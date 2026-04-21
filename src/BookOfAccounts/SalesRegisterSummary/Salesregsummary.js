
import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Checkbox,
  FormControlLabel,
  Radio,
  RadioGroup,
  Grid,
  CircularProgress,
  Autocomplete
} from "@mui/material";

import PrintIcon from "@mui/icons-material/Print";
import CloseIcon from "@mui/icons-material/Close";

import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";


export default function SalesRegSummary() {

  const navigate = useNavigate();

  const getFinancialYear = () => {

  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth() + 1;

  if (month >= 4) {
    return {
      start: `${year}-04-01`,
      end: `${year + 1}-03-31`
    };
  } else {
    return {
      start: `${year - 1}-04-01`,
      end: `${year}-03-31`
    };
  }
};

const fy = getFinancialYear();

const [startDate, setStartDate] = useState(fy.start);
const [endDate, setEndDate] = useState(fy.end);
  const [excelOutput, setExcelOutput] = useState(false);
  const [showSummary, setShowSummary] = useState("0");
  const [salesToCanvassors, setSalesToCanvassors] = useState(false);
  const [accountGroup, setAccountGroup] = useState(null);

  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [printing, setPrinting] = useState(false);

  useEffect(() => {
    fetch("https://publication.microtechsolutions.net.in/php/AccountGroupget.php")
      .then((res) => res.json())
      .then((data) => {
  setGroups(Array.isArray(data?.data) ? data.data : []);
  setLoading(false);
})
      .catch(() => setLoading(false));
  }, []);

  const [activeCompany, setActiveCompany] = useState(null);

  useEffect(() => {
  const selected = localStorage.getItem("SelectedCompany");

  if (selected) {
    try {
      const parsed = JSON.parse(selected);
      setActiveCompany(parsed);

      toast.success(`🏢 ${parsed.CompanyName} Loaded`);
    } catch (e) {
      console.error("Company parse error", e);
      toast.error("❌ Company Load Failed");
    }
  } else {
    toast.warning("⚠️ No Company Selected");
  }
}, []);

const handlePrint = async () => {

  setPrinting(true);

  toast.info("⏳ Generating report...", { icon: "📄" });

  try {

    // 🔴 Step 1: Validate Company
    if (!activeCompany) {
      toast.error("❌ Please select company first!");
      setPrinting(false);
      return;
    }

    // 🔴 Step 2: Validate Account Group
 if (!accountGroup) {
      toast.error("❌ Please select Account Group!");
      setPrinting(false);
      return;
    }

    // 🔴 Step 3: Format Date (SAFE)
    const formatDate = (date) => {
      if (!date) return "";
      const parts = date.split("-"); // ✅ safer for input type="date"
      return `${parts[0]}-${parts[1]}-${parts[2]}`;
    };

    // 🔍 DEBUG
   console.log("API PARAMS:", {
  fromDate: formatDate(startDate),
  toDate: formatDate(endDate),
  accountGroup
});

    // 🔴 Step 4: API CALL (UNCHANGED ✔)
  if (!activeCompany?.Id) {
  toast.error("🏢 Please select company first!");
  return;
}
const response = await axios.get(
  "https://publication.microtechsolutions.net.in/php/get/getSalesRegisterSummary.php",
  {
    params: {
      fromdate: formatDate(startDate),   // ✅ FIXED
      todate: formatDate(endDate),       // ✅ FIXED
      excelOutput: excelOutput ? 1 : 0,
      showSummary: showSummary,
      salesToCanvassors: salesToCanvassors ? 1 : 0,
      accountGroup: accountGroup?.GroupId || "",
      CompanyId: activeCompany?.Id
    }
  }
);


console.log("API RESPONSE:", response.data);
console.log("ROWS:", response.data.data);

    // 🔴 Step 5: Extract Data SAFELY
    const rows = Array.isArray(response?.data?.data)
      ? response.data.data
      : [];

    // 🔴 Step 6: Remove TOTAL row
   const filteredRows = rows; // keep all rows

  if (!filteredRows.length) {
  toast.warning("⚠️ No Data Found, showing empty report");

  // still generate PDF with empty data
  generatePDF([]);
  return;
}

    // 🔴 Step 7: Generate PDF (FIXED)
    generatePDF(filteredRows);

    // ✅ Success Toast
    toast.success("✅ Report Generated Successfully!", { icon: "🎉" });

  } catch (error) {

  console.error("FULL ERROR:", error);

  if (error.response) {
    console.log("STATUS:", error.response.status);
    console.log("DATA:", error.response.data);
    toast.error("❌ Server error (check API)");
  } 
  else if (error.request) {
    console.log("NO RESPONSE:", error.request);
    toast.error("❌ Server not responding (CORS / API down)");
  } 
  else {
    toast.error(`❌ ${error.message}`);
  }
} finally {
    setPrinting(false);
  }
};
  const generatePDF = (rows) => {

    const doc = new jsPDF("p", "mm", "a4");


  const tableRows = rows.map((r) => [
  r.Date === "**TOTAL**" ? "TOTAL" : r.Date || "",

  r.Opening_Balance
    ? r.Opening_Balance.toString().replace(/,/g, "")
    : "",

  r.Debit
    ? r.Debit.toString().replace(/,/g, "")
    : "",

  r.Credit
    ? r.Credit.toString().replace(/,/g, "")
    : "",

  r.Closing_Balance
    ? r.Closing_Balance.toString().replace(/,/g, "")
    : ""
]);


 autoTable(doc, {
  startY: 45, // ✅ FIX

  margin: { top: 45 }, // ✅ VERY IMPORTANT (for next pages)

  head: [[
    "Date",
    "Opening Balance",
    "Debit",
    "Credit",
    "Closing Balance"
  ]],

  body: tableRows,

  styles: { 
    fontSize: 9,
    cellPadding: 2
  },

  columnStyles: {
    1: { halign: "right" },
    2: { halign: "right" },
    3: { halign: "right" },
    4: { halign: "right" }
  },

  headStyles: {
    fillColor: [255, 255, 255],
    textColor: 0,
    lineWidth: 0.3
  },

  theme: "grid",

  didDrawPage: function () {

    const companyName = activeCompany?.CompanyName || "Company Name";
    const address = activeCompany?.Address1 || "";

    doc.setFontSize(16);
    doc.text(companyName.toUpperCase(), 105, 10, { align: "center" });

    doc.setFontSize(11);
    doc.text(address, 105, 16, { align: "center" });

    doc.setFontSize(12);
    doc.text("Sales Register Summary", 105, 22, { align: "center" });

    doc.setFontSize(10);
    doc.text(`From ${startDate} to ${endDate}`, 105, 28, { align: "center" });
  }
});


    window.open(doc.output("bloburl"));
  };

  const handleClose = () => navigate(-1);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg,#eef2f7,#e3e8f0)",
        display: "flex",
        justifyContent: "center",
        pt: 2
      }}
    >
<ToastContainer
  position="top-right"
  autoClose={2500}
  theme="colored"
  toastStyle={{
    borderRadius: "10px",
    fontSize: "14px"
  }}
/>

      <Box width={560}>

        <Typography variant="h5" fontWeight={600} textAlign="center" mb={1}>
          Sales Register Summary
        </Typography>

        {/* PERIOD */}

        <Paper sx={{ p: 2, borderRadius: 1, mb: 1 }}>

          <Typography fontWeight={600} fontSize={15} mb={2}>
            Period
          </Typography>

          <Grid container spacing={2}>

            <Grid xs={6}>
              <TextField
                label="Start Date"
                type="date"
                size="small"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </Grid>

            <Grid xs={6}>
              <TextField
                label="End Date"
                type="date"
                size="small"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </Grid>

          </Grid>

          <FormControlLabel
            sx={{ mt: 1 }}
            control={
              <Checkbox
                size="small"
                checked={excelOutput}
                onChange={(e) => setExcelOutput(e.target.checked)}
              />
            }
            label="Excel output"
          />

        </Paper>

        {/* SHOW SUMMARY */}

        <Paper sx={{ p: 2, borderRadius: 1, mb: 2 }}>

          <Typography fontWeight={600} fontSize={15}>
            Show Summary ?
          </Typography>

          <RadioGroup
            row
            value={showSummary}
            onChange={(e) => setShowSummary(e.target.value)}
          >
            <FormControlLabel value="1" control={<Radio size="small" />} label="Yes" />
            <FormControlLabel value="0" control={<Radio size="small" />} label="No" />
          </RadioGroup>

          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={salesToCanvassors}
                onChange={(e) => setSalesToCanvassors(e.target.checked)}
              />
            }
            label="Sales To Canvassors"
          />

        </Paper>

        {/* ACCOUNT GROUP */}

        <Paper sx={{ p: 2, borderRadius: 1, mb: 3 }}>

          <Typography fontWeight={600} fontSize={15} mb={1}>
            Account Group
          </Typography>
  <Autocomplete
  size="small"
  fullWidth
  options={groups || []}
  loading={loading}
  value={accountGroup}
  getOptionLabel={(option) => option?.GroupName || ""}
  isOptionEqualToValue={(option, value) =>
    Number(option?.GroupId) === Number(value?.GroupId)
  }
  onChange={(e, newValue) => {
    setAccountGroup(newValue);
  }}
  renderInput={(params) => (
    <TextField {...params} label="Select Account Group" />
  )}
/>



        </Paper>

        <Box display="flex" justifyContent="center" gap={2.5}>

          <Button
            variant="contained"
            disabled={printing}
            startIcon={printing ? <CircularProgress size={20} /> : <PrintIcon />}
            onClick={handlePrint}
            sx={{
              px: 3.5,
              py: 1,
              fontWeight: 600,
              borderRadius: 2,
              minWidth: 170
            }}
          >
            {printing ? "Generating..." : "Print Report"}
          </Button>

          <Button
            variant="contained"
            color="error"
            startIcon={<CloseIcon />}
            onClick={handleClose}
            sx={{
              px: 3.5,
              py: 1,
              fontWeight: 600,
              borderRadius: 2,
              minWidth: 120
            }}
          >
            Close
          </Button>

        </Box>

      </Box>
    </Box>
  );
}