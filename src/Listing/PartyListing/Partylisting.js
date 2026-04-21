import { useState, useEffect, useRef } from "react";
import {
  Box,
  Paper,
  Typography,
  Grid,
  TextField,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Button,
  Stack
} from "@mui/material";

import PrintIcon from "@mui/icons-material/Print";
import CloseIcon from "@mui/icons-material/Close";


import jsPDF from "jspdf";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import autoTable from "jspdf-autotable";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function PartyListing() {
const showToast = {
  loading: (msg) => {
    toast.dismiss(); // clear old
    toast.loading(`⏳ ${msg}`, {
      toastId: "main",   // ✅ use toastId (important)
      style: {
        borderRadius: "12px",
        background: "#1e293b",
        color: "#fff",
        fontWeight: "500",
        padding: "12px 16px",
      },
    });
  },

  updateLoading: (msg) => {
    toast.update("main", {
      render: `📄 ${msg}`,
      isLoading: true,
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
    toast.dismiss(); // ✅ ensure visible
    toast.warning(`⚠️ ${msg}`, {
      autoClose: 2500,
    });
  },
};

  const navigate = useNavigate();
  const reportRef = useRef();
  const [groupHead, setGroupHead] = useState("");
  const [city, setCity] = useState(0);

  const [mailingFormat, setMailingFormat] = useState(true);
  const [onlyNameMobile, setOnlyNameMobile] = useState(false);

  const [cities, setCities] = useState([]);
  const [groupHeads, setGroupHeads] = useState([]);

  const [printing, setPrinting] = useState(false);
 
  const [partyData, setPartyData] = useState([]);
  const [activeCompany, setActiveCompany] = useState(null);

  


useEffect(() => {
  const selected = localStorage.getItem("SelectedCompany");

  if (selected) {
    try {
      const parsed = JSON.parse(selected);
      setActiveCompany(parsed);
    } catch (e) {
      console.error("Company parse error", e);
    }
  }
}, []);

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    loadCities();
    loadGroupHeads();
  }, []);
const loadCities = async () => {
  try {
    const res = await axios.get(
      "https://publication.microtechsolutions.net.in/php/Collegeget.php"
    );

    let list = [];

    if (Array.isArray(res.data)) {
      list = res.data;
    } else if (Array.isArray(res.data.data)) {
      list = res.data.data;
    } else if (Array.isArray(res.data.result)) {
      list = res.data.result;
    }

    // ✅ Remove duplicates using CityId
    const uniqueCities = [];
    const seen = new Set();

    list.forEach((item) => {
      if (!seen.has(item.CityId)) {
        seen.add(item.CityId);
        uniqueCities.push({
          CityId: item.CityId,
          CityName: item.CityName
        });
      }
    });

    setCities(uniqueCities);

  } catch (err) {
    console.error("City API Error:", err);
    setCities([]);
  }
};




  const loadGroupHeads = async () => {
    try {

      const res = await axios.get(
        "https://publication.microtechsolutions.net.in/php/AccountGroupget.php"
      );

      let list = [];

      if (Array.isArray(res.data)) {
        list = res.data;
      } else if (Array.isArray(res.data.data)) {
        list = res.data.data;
      } else if (Array.isArray(res.data.result)) {
        list = res.data.result;
      }

      setGroupHeads(list);

    } catch (err) {
      console.error("Group Head API Error:", err);
      setGroupHeads([]);
    }
  };

  /* ================= PRINT FUNCTION ================= */
 const handlePrint = async () => {
  try {

    // 🛑 COMPANY CHECK
    if (!activeCompany?.Id) {
      showToast.error("🏢 Please select company first");
      return;
    }

    // 🛑 GROUP HEAD CHECK
    if (!groupHead) {
      showToast.warning("⚠️ Please select Group Head");
      return;
    }

    // 🛑 CITY CHECK
    if (!city) {
      showToast.warning("📍 Please select City");
      return;
    }

    setPrinting(true);

    // ✅ START LOADING TOAST
    showToast.loading("Fetching party data...");

    const res = await axios.get(
      "https://publication.microtechsolutions.net.in/php/get/getPartyListing.php",
      {
        params: {
          groupName: groupHead || "",
          CanvassorId: 0,
          areaId: Number(city) || 0,
          CompanyId: activeCompany?.Id
        }
      }
    );

    console.log("API RESPONSE:", res.data);

    const data = Array.isArray(res.data?.data)
      ? res.data.data
      : [];

    setPartyData(data);

    // 🔴 NO DATA CASE
    if (!data.length) {
      showToast.warning("No data found");
      setPrinting(false);   // ✅ IMPORTANT FIX
      return;
    }

    // ✅ UPDATE LOADING
    showToast.updateLoading("Generating PDF...");

    const doc = new jsPDF("p", "mm", "a4");

    const tableColumn = ["Area", "Particulars", "Account Group"];

    const tableRows = data.map((row) => [
      row?.Area || "-",
      row?.CanvassorName || "-",
      row?.GroupName || "-"
    ]);

    autoTable(doc, {
      startY: 28,
      head: [tableColumn],
      body: tableRows,
      styles: { fontSize: 8 },
      margin: { left: 10, right: 10, top: 30 },

      didDrawPage: function () {
        doc.setFontSize(14);
        doc.text(
          activeCompany?.CompanyName || "Company Name",
          105,
          10,
          { align: "center" }
        );

        doc.setFontSize(11);
        doc.text("Party Listing", 105, 16, { align: "center" });

        doc.setFontSize(10);
        doc.text("SUNDRY DEBTORS - COLL.", 105, 22, { align: "center" });

        doc.setFontSize(10);
        doc.text(
          activeCompany?.Address1 || activeCompany?.Address || "",
          105,
          26,
          { align: "center" }
        );
      }
    });

    // ✅ OPEN PDF
    window.open(doc.output("bloburl"), "_blank");

    // ✅ SUCCESS TOAST
    showToast.success("PDF generated successfully 🎉");

  } catch (error) {
    console.error(error);

    // ❌ ERROR TOAST
    showToast.error("Something went wrong ❌");

  } finally {
    setPrinting(false);
  }
};
  /* ================= UI ================= */

  return (
   
    
    <>
    <ToastContainer
      position="top-right"
      autoClose={2000}
      hideProgressBar={false}
      newestOnTop
      closeOnClick
      pauseOnHover
      theme="colored"
    />
   


    <Box sx={{ minHeight: "100vh", bgcolor: "#eef2f6", pt: 4 }}>
      <Box width={520} mx="auto">

     



        <Typography variant="h6"  textAlign='center' fontWeight={700} mb={3}>
          Party Listing
        </Typography>

        <Paper sx={{ p: 3, borderRadius: 3 }}>

          <Stack spacing={3}>

            {/* GROUP HEAD */}

      <TextField
  select
  size="small"
  label="Group Head"
  value={groupHead}
  onChange={(e) => setGroupHead(e.target.value)}
  fullWidth
>
  <MenuItem value="">Select</MenuItem>

  {groupHeads.map((g, index) => {
    const name = g.GroupName ?? g.AccountGroupName ?? "No Name";

    return (
      <MenuItem key={index} value={name}>
        {name}
      </MenuItem>
    );
  })}
</TextField>

            {/* CITY */}

           <TextField
  select
  size="small"
  label="City / District"
value={city}
 onChange={(e) => setCity(Number(e.target.value))}
  fullWidth
>

 <MenuItem value={0}>Select</MenuItem>
  {cities.map((c, index) => (
    <MenuItem key={index} value={c.CityId}>
      {c.CityName}
    </MenuItem>
  ))}

</TextField>

          </Stack>

          {/* OPTIONS */}
          <Grid container spacing={2} mt={3}>
            <Grid item xs={6}>
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={mailingFormat}
                    onChange={(e) =>
                      setMailingFormat(e.target.checked)
                    }
                  />
                }
                label="Mailing Format"
              />
            </Grid>

            <Grid item xs={6}>
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={onlyNameMobile}
                    onChange={(e) =>
                      setOnlyNameMobile(e.target.checked)
                    }
                  />
                }
                label="Only Name & Mobile"
              />
            </Grid>
          </Grid>

          {/* BUTTONS */}
          <Stack
            direction="row"
            spacing={2}
            justifyContent="center"
            mt={3}
          >
            <Button
              variant="contained"
              startIcon={<PrintIcon />}
              
         onClick={() => {

  // ✅ Check Group Head
 if (!groupHead) {
  showToast.warning("Please select Group Head");
  return;
}

  // ✅ Check City
  if (!city) {
    showToast.warning("Please select City");
    return;
  }

  // ✅ Call print
  handlePrint();
}}
              disabled={printing}
            >
              Print
            </Button>

            <Button
              variant="contained"
              color="error"
              startIcon={<CloseIcon />}
              onClick={() => navigate(-1)}
            >
              Close
            </Button>
          </Stack>

        </Paper>
      </Box>

      {/* ================= PRINT STRUCTURE ================= */}

      <Box
        ref={reportRef}
        sx={{
          position: "absolute",
          left: "-9999px",
          width: "210mm",
          minHeight: "297mm",
          p: "20mm",
          bgcolor: "#fff",
          fontFamily: "serif",
          fontSize: "13px"
        }}
      >

        <Typography align="center" fontWeight="bold" fontSize={18}>
         {activeCompany?.CompanyName}
        </Typography>




      <Typography variant="h6" textAlign='center'  mb={2}>
         Party Listing
      </Typography>

        <Typography align="center" mb={3}>
          SUNDRY DEBTORS - COLL.
        </Typography>

        <table width="100%" style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={thStyle}>Area</th>
              <th style={thStyle}>Particulars</th>
              <th style={thStyle}>Account Group</th>
            </tr>
          </thead>
          <tbody>
  {partyData.length > 0 ? (
    partyData.map((row, index) => (
      <tr key={index}>
     <td style={tdStyle}>
  {row?.Area && row.Area.trim() !== "" && row.Area !== "N/A"
    ? row.Area
    : "-"}
</td>

<td style={tdStyle}>
  {row?.CanvassorName && row.CanvassorName.trim() !== "" && row.CanvassorName !== "N/A"
    ? row.CanvassorName
    : "-"}
</td>

<td style={tdStyle}>
  {row?.GroupName && row.GroupName.trim() !== "" && row.GroupName !== "N/A"
    ? row.GroupName
    : "-"}
</td>
      </tr>
    ))
  ) : (
    <tr>
      <td style={tdStyle} colSpan={3}>
        No Data Found
      </td>
    </tr>
  )}
</tbody>
        </table>

      </Box>

    </Box>
    </>
  );
}

const thStyle = {
  border: "1px solid black",
  padding: "6px",
  textAlign: "left"
};

const tdStyle = {
  border: "1px solid black",
  padding: "6px"
};