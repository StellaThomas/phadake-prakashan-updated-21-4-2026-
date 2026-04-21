
import React, { useState, useRef, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  CircularProgress
} from "@mui/material";

import DateRangeIcon from "@mui/icons-material/DateRange";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import PrintIcon from "@mui/icons-material/Print";
import CloseIcon from "@mui/icons-material/Close";

import { useNavigate } from "react-router-dom";
import CashflowdaywisePrint from "./CashflowdaywisePrint";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import Autocomplete from "@mui/material/Autocomplete";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function CashFlowDaywise() {

  const navigate = useNavigate();
// ✅ FIRST define function
const getFinancialYear = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth() + 1;

  let startYear = year;
  let endYear = year + 1;

  if (month < 4) {
    startYear = year - 1;
    endYear = year;
  }

  return {
    start: `${startYear}-04-01`,
    end: `${endYear}-03-31`,
  
  };
};

// ✅ THEN call it
const fy = getFinancialYear();

// ✅ THEN use in state
const [startDate, setStartDate] = useState(fy.start);
const [endDate, setEndDate] = useState(fy.end);
const [accountGroup, setAccountGroup] = useState("");

  const [groups, setGroups] = useState([]);
 const [loading, setLoading] = useState(false);

  const reportRef = useRef(null);

  const [printing, setPrinting] = useState(false);
  const [activeCompany, setActiveCompany] = useState(null);
  const [parties, setParties] = useState([]);
const [selectedParty, setSelectedParty] = useState(null);
const [loadingParties, setLoadingParties] = useState(false);

  const [rows, setRows] = useState([]);
useEffect(() => {
  const selected = localStorage.getItem("SelectedCompany");

  if (selected) {
    try {
      const parsed = JSON.parse(selected);
      setActiveCompany(parsed);
      console.log("✅ Company Loaded:", parsed);
    } catch (e) {
      console.error("❌ Company parse error", e);
    }
  }
}, []);

useEffect(() => {
  if (!activeCompany) return;

  console.log("🚀 Company Ready:", activeCompany);

  fetchGroups();

}, [activeCompany]);


const fetchGroups = async () => {
  try {
    setLoading(true);

    const res = await axios.get(
      "https://publication.microtechsolutions.net.in/php/AccountGroupget.php"
    );

    console.log("✅ FULL RESPONSE:", res.data);

    const groupArray = Array.isArray(res.data?.data)
      ? res.data.data
      : [];

    console.log("✅ GROUP ARRAY:", groupArray);

    setGroups(groupArray);

  } catch (err) {
    console.error("❌ Group error:", err);
    setGroups([]);
  } finally {
    setLoading(false);
  }
};




  /* FETCH CASH FLOW DATA */
const fetchData = async () => {

  try {

    // 🛑 COMPANY CHECK (IMPORTANT)
    if (!activeCompany?.Id) {
      console.warn("Company not selected");
      return [];
    }

    const res = await axios.get(
      "https://publication.microtechsolutions.net.in/php/get/getCashFlowDaywise.php",
      {
        params: {
          fromdate: startDate,
          todate: endDate,
          accountGroup: accountGroup || "",

          // 🔥 CompanyId
          CompanyId: activeCompany?.Id
        }
      }
    );

    console.log("API RESPONSE:", res.data);

    // ✅ SAFE DATA
    const data = Array.isArray(res.data?.data)
      ? res.data.data
      : [];

    return data;

  } catch (error) {

    console.error("API ERROR:", error);

    return [];

  }

};
  /* PRINT */
  
  const handlePrint = async () => {
  setPrinting(true);

  try {
    if (!activeCompany?.Id) {
      toast.error("❌ Please select a company first");
      return;
    }

    if (!accountGroup) {
      toast.error("❌ Please select Account Group");
      return;
    }

    toast.info("⏳ Generating Report...");

    const data = await fetchData();

    if (!data.length) {
      toast.error("❌ No Data Found");
      return;
    }

    setRows(data);

    await new Promise(resolve => setTimeout(resolve, 800));

    const element = reportRef.current;

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true
    });

    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");

    const imgWidth = 210;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.setFontSize(14);
    pdf.text(activeCompany?.CompanyName || "", 105, 10, { align: "center" });

    pdf.setFontSize(10);
    pdf.text(activeCompany?.Address1 || "", 105, 16, { align: "center" });

    pdf.setFontSize(12);
    pdf.text("Cash Flow Daywise", 105, 22, { align: "center" });

    pdf.setFontSize(10);
    pdf.text(`From ${startDate} To ${endDate}`, 105, 28, { align: "center" });

    pdf.line(10, 32, 200, 32);

    pdf.addImage(imgData, "PNG", 0, 35, imgWidth, imgHeight);

    window.open(pdf.output("bloburl"), "_blank");

    toast.success("✅ Report Generated Successfully 🎉");

  } catch (err) {
    console.error(err);
    toast.error("❌ Error");
  } finally {
    setPrinting(false);
  }
};

  const handleClose = () => navigate(-1);

  return (

    <Box sx={{
      minHeight: "100vh",
      background: "linear-gradient(135deg,#eef2f7,#e3e8f0)",
      display: "flex",
      justifyContent: "center",
      pt: 4
    }}>

<ToastContainer position="top-right" autoClose={2000} theme="colored" />
      <Box width={540}>

        <Typography variant="h5" fontWeight={600} textAlign="center" mb={2}>
          Cash Flow Daywise
        </Typography>

        {/* PERIOD */}

        <Paper elevation={5} sx={{ p: 2.5, mb: 2.5 }}>

          <Box display="flex" gap={1} mb={1.5}>
            <DateRangeIcon color="primary"/>
            <Typography fontWeight={600}>Period</Typography>
          </Box>

          <Grid container spacing={2}>

            <Grid item xs={6}>
              <TextField
                label="Start Date"
                type="date"
                size="small"
                fullWidth
                value={startDate}
                InputLabelProps={{ shrink:true }}
                onChange={(e)=>setStartDate(e.target.value)}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                label="End Date"
                type="date"
                size="small"
                fullWidth
                value={endDate}
                InputLabelProps={{ shrink:true }}
                onChange={(e)=>setEndDate(e.target.value)}
              />
            </Grid>

          </Grid>

        </Paper>

        {/* ACCOUNT GROUP */}

        <Paper elevation={5} sx={{ p: 2.5 }}>

          <Box display="flex" gap={1} mb={1.5}>
            <AccountBalanceIcon color="primary"/>
            <Typography fontWeight={600}>Account Group</Typography>
          </Box>
<Autocomplete
  options={groups || []}
  loading={loading}
  value={
    groups.find(
      g => g.GroupName === accountGroup || g.accountGroup === accountGroup
    ) || null
  }
  onChange={(e, v) =>
    setAccountGroup(v?.GroupName || v?.accountGroup || "")
  }
  getOptionLabel={(o) => o?.GroupName || o?.accountGroup || ""}
  isOptionEqualToValue={(option, value) =>
    option?.GroupName === value?.GroupName ||
    option?.accountGroup === value?.accountGroup
  }
  renderInput={(params) => (
    <TextField
      {...params}
      size="small"
      placeholder="Select Account Group"
      InputProps={{
        ...params.InputProps,
        endAdornment: (
          <>
            {loading ? <CircularProgress size={20}/> : null}
            {params.InputProps.endAdornment}
          </>
        )
      }}
    />
  )}
/>




        </Paper>

        {/* BUTTONS */}

        <Box display="flex" justifyContent="center" gap={2.5} mt={3}>

          <Button
            variant="contained"
            startIcon={<PrintIcon/>}
            onClick={handlePrint}
            disabled={printing}
          >
            {printing ? "Generating..." : "Print Report"}
          </Button>

          <Button
            variant="contained"
            color="error"
            startIcon={<CloseIcon/>}
            onClick={handleClose}
          >
            Close
          </Button>

        </Box>

      </Box>

      {/* HIDDEN PRINT */}

      <Box sx={{ position:"absolute", top:"-10000px" }}>

        <div ref={reportRef}>

        <CashflowdaywisePrint
  startDate={startDate}
  endDate={endDate}
 rows={rows.length ? rows : []}
  company={activeCompany}   // ✅ ADD THIS
/>


        </div>

      </Box>

    </Box>

  );

}