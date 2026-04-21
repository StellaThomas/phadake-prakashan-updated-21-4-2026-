import { useState, useEffect, useRef } from "react";
import {
  Box,
  Paper,
  Typography,
  Grid,
  Button,
  Stack,
  TextField,
  Checkbox,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  CircularProgress,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  InputAdornment
} from "@mui/material";

import EventIcon from "@mui/icons-material/Event";
import BusinessIcon from "@mui/icons-material/Business";
import PrintIcon from "@mui/icons-material/Print";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";

import axios from "axios";
import dayjs from "dayjs";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useNavigate } from "react-router-dom";
import React from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";



export default function PartywiseSalesReceipt() {

 const showToast = {
  loading: (msg) => {
    toast.dismiss(); // clear old toast
    toast.loading(`⏳ ${msg}`, {
      toastId: "main",
      style: {
        borderRadius: "10px",
        background: "#1e293b",
        color: "#fff",
        fontWeight: "500"
      }
    });
  },

  success: (msg) => {
    toast.update("main", {
      render: `🎉 ${msg}`,
      type: "success",
      isLoading: false,
      autoClose: 2000,
    });
  },

  error: (msg) => {
    toast.update("main", {
      render: `❌ ${msg}`,
      type: "error",
      isLoading: false,
      autoClose: 3000,
    });
  },

  warning: (msg) => {
    toast.dismiss();
    toast.warning(`⚠️ ${msg}`, {
      autoClose: 2500,
    });
  },

  info: (msg) => {
    toast.info(`ℹ️ ${msg}`);
  }
};

  const reportRef = useRef();
  const [panel, setPanel] = useState("period");
  const [printing, setPrinting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  /* ================= FINANCIAL YEAR LOGIC ================= */
  const today = dayjs();
  const fyYear = today.month() >= 3 ? today.year() : today.year() - 1;
  const [startDate, setStartDate] = useState(`${fyYear}-04-01`);
  const [endDate, setEndDate] = useState(`${fyYear + 1}-03-31`);

  /* ================= DATA STATES ================= */
  const [cities, setCities] = useState([]);
  const [selectedCities, setSelectedCities] = useState([]);
  const [loadingCities, setLoadingCities] = useState(false);
  const [reportData, setReportData] = useState([]);
  const [loadingReport, setLoadingReport] = useState(false);
  const [activeCompany, setActiveCompany] = useState(null);

const navigate = useNavigate()
  useEffect(() => {
    loadCities();
  }, []);

useEffect(() => {
  const selected = localStorage.getItem("SelectedCompany");

  if (selected) {
    try {
      const parsedCompany = JSON.parse(selected);
      setActiveCompany(parsedCompany);
    } catch (e) {
      console.error("Error parsing company data", e);
    }
  }
}, []);

const loadCities = async () => {
  try {
    setLoadingCities(true);

    if (!toast.isActive("cities")) {
  toast.loading("Loading cities...", { id: "cities" });
}

    const res = await axios.get("https://publication.microtechsolutions.net.in/php/Cityget.php");

   const list = [...new Set(
  res.data.map(x => x.CityName || Object.values(x)[0])
)];
    setCities(list);

    toast.update("cities", {
      render: "Cities loaded successfully ✅",
      type: "success",
      isLoading: false,
      autoClose: 3000,
    });

  } catch (error) {
    toast.update("cities", {
      render: "Failed to load cities ❌",
      type: "error",
      isLoading: false,
      autoClose: 3000,
    });
    setCities([]);
  } finally {
    setLoadingCities(false);
  }
};

  const toggleCity = (name) => {
    setSelectedCities(prev =>
      prev.includes(name) ? prev.filter(x => x !== name) : [...prev, name]
    );
  };

  const handleSelectAll = () => {
    if (selectedCities.length === cities.length) {
      setSelectedCities([]);
    } else {
      setSelectedCities(cities);
    }
  };

  const filteredCities = cities.filter(city => 
    city.toLowerCase().includes(searchTerm.toLowerCase())
  );

 const loadReport = async () => {
  try {
    setLoadingReport(true);

    // 🛑 COMPANY CHECK
    if (!activeCompany?.Id) {
      showToast.warning("Please select company first");
      return [];
    }

    // ✅ SINGLE LOADING TOAST
    showToast.loading("Preparing report...");

    const params = {
      fromDate: startDate,
      toDate: endDate,
      CompanyId: activeCompany?.Id
    };

    // ✅ CITY FILTER
    if (selectedCities.length > 0) {
      params.city = selectedCities.join(",");
    }

    console.log("SENDING PARAMS:", params);

    const res = await axios.get(
      "https://publication.microtechsolutions.net.in/php/get/getPartywiseSalesReceipt.php",
      { params }
    );

    console.log("API RESPONSE:", res.data);

    // ✅ SUCCESS CASE
    if (res.data?.success && res.data.data?.length > 0) {
      const groupedData = groupByCity(res.data.data);

      setReportData(groupedData);

      // ✅ UPDATE LOADING → SUCCESS
      showToast.success("Report loaded successfully");

      return groupedData;
    } 
    // ⚠️ NO DATA
    else {
      setReportData([]);

      // ⚠️ REPLACE LOADING WITH WARNING
      showToast.warning("No data found");

      return [];
    }

  } catch (error) {
    console.error("API ERROR:", error);

    // ❌ ERROR (REPLACE LOADING)
    showToast.error("Failed to fetch report");

    setReportData([]);
    return [];

  } finally {
    setLoadingReport(false);
  }
};





const groupByCity = (data) => {
  const grouped = {};

  data.forEach((item) => {
    const city = item.City;

    if (!grouped[city]) {
      grouped[city] = {
        cityName: city,
        parties: [],
        totalOpBal: 0,
        totalBills: 0,
        totalReceipt: 0,
        totalClosing: 0,
      };
    }

   grouped[city].parties.push({
  id: item.SrNo,   // ✅ ADD THIS
  name: item.Party,
  opBal: item.OPBal,
  bills: item.Bills,
  other: item.Other,
  receipt: item.Receipt,
  closingBal: item.ClosingBal,
});

grouped[city].totalOpBal += Number(item.OPBal || 0);
grouped[city].totalBills += Number(item.Bills || 0);
grouped[city].totalReceipt += Number(item.Receipt || 0);
grouped[city].totalClosing += Number(item.ClosingBal || 0);
  });

  return Object.values(grouped);
};

const handlePrint = async (data = reportData) => {
  try {
    setPrinting(true);

    // 🛑 NO DATA CHECK
    if (!data || data.length === 0) {
      showToast.warning("No data available to print");
      return;
    }

    // ✅ START LOADING TOAST
    showToast.loading("Generating PDF...");

    const pdf = new jsPDF("p", "mm", "a4");

    let y = 28;

    data.forEach((district) => {
      pdf.setFontSize(10);
      pdf.text(`Dist: ${district.cityName}`, 14, y);
      y += 4;

      const tableData = district.parties.map((party, index) => [
        index + 1,
        party.name,
        Number(party.opBal || 0).toFixed(2),
        Number(party.bills || 0).toFixed(2),
        Number(party.other || 0).toFixed(2),
        Number(party.receipt || 0).toFixed(2),
        Number(party.closingBal || 0).toFixed(2),
      ]);

      // ✅ SUBTOTAL ROW
      tableData.push([
        "",
        "Sub Total",
        Number(district.totalOpBal || 0).toFixed(2),
        Number(district.totalBills || 0).toFixed(2),
        "0.00",
        Number(district.totalReceipt || 0).toFixed(2),
        Number(district.totalClosing || 0).toFixed(2),
      ]);

      autoTable(pdf, {
        startY: y,
        head: [[
          "Sr No",
          "Name Of Party",
          "OP Bal",
          "Bills",
          "Other",
          "Receipt",
          "Closing Bal"
        ]],
        body: tableData,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [200, 200, 200] },
        margin: { top: 35, left: 10, right: 10 },
      });

      y = pdf.lastAutoTable.finalY + 6;
    });

    // ✅ OPEN PDF
    const blobUrl = pdf.output("bloburl");
    window.open(blobUrl, "_blank");

    // ✅ SUCCESS TOAST (replace loading)
    showToast.success("PDF generated successfully");

  } catch (err) {
    console.error(err);

    // ❌ ERROR TOAST
    showToast.error("Failed to generate PDF");

  } finally {
    setPrinting(false);
  }
};

  return (
    <Box sx={{ minHeight: "90vh", p: 1, bgcolor: "#f5f7f9" }}>
      {/* HEADER */}
      <Box sx={{ mb: 1, pb: 1, borderBottom: "2px solid #1976d2" }}>
        <Typography variant="h5" fontWeight={700} color="primary.main">
          Partywise Sales & Receipt
        </Typography>
      </Box>

      <ToastContainer
  position="top-right"
  autoClose={2000}   // 🔥 faster close
  hideProgressBar
  newestOnTop
  closeOnClick
  pauseOnHover
  theme="colored"
/>


      <Grid container spacing={2}>
        {/* LEFT NAVIGATION PANEL */}
        <Grid item xs={12} md={3}>
          <Paper elevation={2} sx={{ borderRadius: 1, overflow: 'hidden' }}>
            <Stack>
              <ListItemButton 
                selected={panel === "period"} 
                onClick={() => setPanel("period")}
                sx={{ py: 2, "&.Mui-selected": { borderRight: "4px solid #1976d2" } }}
              >
                <ListItemIcon><EventIcon color={panel === "period" ? "primary" : "inherit"} /></ListItemIcon>
                <ListItemText primary="Period" primaryTypographyProps={{ fontWeight: panel === "period" ? 700 : 500 }} />
              </ListItemButton>
              
              <Divider />
              
              <ListItemButton 
                selected={panel === "city"} 
                onClick={() => setPanel("city")}
                sx={{ py: 2, "&.Mui-selected": { borderRight: "4px solid #1976d2" } }}
              >
                <ListItemIcon><BusinessIcon color={panel === "city" ? "primary" : "inherit"} /></ListItemIcon>
                <ListItemText primary="City / District" primaryTypographyProps={{ fontWeight: panel === "city" ? 700 : 500 }} />
              </ListItemButton>
            </Stack>
          </Paper>
        </Grid>

    {/* RIGHT CONTENT PANEL */}
<Grid item xs={12} md={9}>
  <Paper 
    elevation={2} 
    sx={{ 
      p: 2, 
      borderRadius: 1, 
      height: 'fit-content', // This shrinks the paper to fit the content
      display: 'flex', 
      flexDirection: 'column' 
    }}
  >
    {/* CONTENT AREA - REMOVED flexGrow: 1 */}
    <Box sx={{ mb: 1 }}>
      {panel === "period" ? (
        <Box>
          <Typography variant="h6" fontWeight={600} gutterBottom color="primary">Date Range Selection</Typography>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField label="From Date" type="date" fullWidth InputLabelProps={{ shrink: true }} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="To Date" type="date" fullWidth InputLabelProps={{ shrink: true }} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </Grid>
          </Grid>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="h6" fontWeight={600} color="primary">City / District Selection</Typography>
            <Button size="small" onClick={handleSelectAll}>Select All</Button>
          </Box>
          <TextField
            fullWidth size="small" placeholder="Search city..." sx={{ mb: 1 }}
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{ startAdornment: (<InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>) }}
          />
          <Box sx={{ 
            maxHeight: '200px', // Keeps the list scrollable but contained
            overflowY: "auto", 
            bgcolor: "#fafafa", 
            borderRadius: 1, 
            border: "1px solid #eee"
          }}>
            {loadingCities ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 1 }}><CircularProgress size={24} /></Box>
            ) : (
              <List dense>
               {cities
  .filter(c => c.toLowerCase().includes(searchTerm.toLowerCase()))
  .map((city, index) => (
    <ListItemButton
      key={`${city}-${index}`}   // ✅ FIXED
      onClick={() => toggleCity(city)}
    >
                    <ListItemIcon sx={{ minWidth: 40 }}><Checkbox checked={selectedCities.includes(city)} size="small" /></ListItemIcon>
                    <ListItemText primary={city} />
                  </ListItemButton>
                ))}
              </List>
            )}
          </Box>
        </Box>
      )}
    </Box>

    {/* ACTION BUTTONS - NOW SITTING DIRECTLY BELOW CONTENT */}
    <Box sx={{ mt: 1 }}>
      <Divider sx={{ mb: 2 }} />
      <Stack direction="row" spacing={2} justifyContent="flex-end">
        <Button
          variant="contained"
          startIcon={<PrintIcon />}

   onClick={async () => {

  if (!startDate || !endDate) {
    showToast.warning("Please select date range");
    return;
  }

  // ✅ Only ONE loading
  showToast.loading("Preparing report...");

  const data = await loadReport();

  if (!data || data.length === 0) {
    showToast.warning("No data found");
    return;
  }

  // ✅ Direct print (no extra loading)
  await handlePrint(data);

}}

          disabled={printing}
          sx={{ minWidth: 120, textTransform: 'none', fontWeight: 600 }}
        >
          {printing ? "Processing..." : "Print Report"}
        </Button>
        <Button 
          variant="outlined" 
          color="error" 
          startIcon={<CloseIcon />}
          onClick={() => navigate(-1)}
          sx={{ minWidth: 120, textTransform: 'none', fontWeight: 600 }}
        >
          Cancel
        </Button>
      </Stack>
    </Box>
  </Paper>
</Grid></Grid>



    {/* ================= HIDDEN PRINT AREA ================= */}
<Box
  ref={reportRef}
  sx={{
    position: "absolute",
    left: "-9999px",
    width: "210mm",
    p: "10mm",
    bgcolor: "#fff",
    color: "#000",
    fontFamily: "'Times New Roman', Times, serif", // Classic report font
  }}
>
  {/* Report Header */}
  <Typography align="center" sx={{ fontSize: "20px", fontWeight: "bold" }}>
  {activeCompany?.CompanyName || ""}
</Typography>
  <Typography align="center" sx={{ fontSize: "14px", fontWeight: 500 }}>
    Partywise Sales & Receipt Statement
  </Typography>
  <Typography align="center" sx={{ fontSize: "12px", mb: 2 }}>
    From {dayjs(startDate).format("DD-MM-YYYY")} To {dayjs(endDate).format("DD-MM-YYYY")}
  </Typography>

  <Table
    size="small"
    sx={{
      mt: 1,
      "& .MuiTableCell-root": {
        border: "none", // Most classic reports use minimal borders
        borderBottom: "1px solid #ccc",
        fontSize: "11px",
        p: "4px 2px",
        color: "#000",
      },
    }}
  >
<TableHead>
  <TableRow
    sx={{
      borderTop: "2px solid black",
      borderBottom: "2px solid black",
      "& .MuiTableCell-root": {
        fontWeight: "bold",
        fontSize: "12px",
        color: "#000",
        textAlign: "center"
      }
    }}
  >
    <TableCell>Sr. No.</TableCell>
    <TableCell>Name Of Party</TableCell>
    <TableCell align="right">OP. Bal</TableCell>
    <TableCell align="right">Bills</TableCell>
    <TableCell align="right">Other</TableCell>
    <TableCell align="right">Receipt</TableCell>
    <TableCell align="right">Closing Bal</TableCell>
  </TableRow>
</TableHead>
    <TableBody>
      {/* Logic Note: If you have data grouped by district, 
          you would map through districts first. 
          Example UI implementation based on your screenshot:
      */}
      {reportData.length > 0 ? (

       reportData.map((district, dIdx) => (
  <React.Fragment key={`${district.cityName}-${dIdx}`}>

    <TableRow>
      <TableCell colSpan={7}>
        Dist. : {district.cityName}
      </TableCell>
    </TableRow>

    {district.parties.map((party, pIdx) => (
     <TableRow key={`${party.id}-${pIdx}`}>
        <TableCell>{pIdx + 1}</TableCell>
        <TableCell>{party.name}</TableCell>
      </TableRow>
    ))}

  </React.Fragment>
))
      ) : (
        <TableRow>
          <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
            No Data Available for selected period/cities
          </TableCell>
        </TableRow>
      )}
    </TableBody>
  </Table>
</Box></Box>
  )}