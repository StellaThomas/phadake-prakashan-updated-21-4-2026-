
import React, { useState, useRef ,useEffect} from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Grid
} from "@mui/material";

import Autocomplete from "@mui/material/Autocomplete";
import DateRangeIcon from "@mui/icons-material/DateRange";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import PrintIcon from "@mui/icons-material/Print";
import CloseIcon from "@mui/icons-material/Close";

import { useNavigate } from "react-router-dom";
import CashflowmonthwisePrint from "./CashflowmonthwisePrint";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";


export default function CashFlowMonthwise() {

  const navigate = useNavigate();

 const getFinancialYear = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth() + 1;

  if (month >= 4) {
    return {
      start: `${year}-04-01`,
      end: `${year + 1}-03-31`,
    };
  } else {
    return {
      start: `${year - 1}-04-01`,
      end: `${year}-03-31`,
    };
  }
};

const fy = getFinancialYear();

const [startDate, setStartDate] = useState(fy.start);
const [endDate, setEndDate] = useState(fy.end);
  const [accountGroup, setAccountGroup] = useState("");
  const [activeCompany, setActiveCompany] = useState(null);

  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  const [rows, setRows] = useState([]);

  const reportRef = useRef(null);
  const [printing, setPrinting] = useState(false);

  /* ACCOUNT GROUP LIST */
useEffect(() => {
  fetch("https://publication.microtechsolutions.net.in/php/AccountGroupget.php")
    .then(res => res.json())
    .then(data => {
      setGroups(Array.isArray(data?.data) ? data.data : []);
      setLoading(false);
    })
    .catch(() => setLoading(false));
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


 const fetchData = async () => {

  try {

    // 🛑 COMPANY CHECK (IMPORTANT)
    if (!activeCompany?.Id) {
      console.warn("Company not selected");
      return [];
    }

    const res = await axios.get(
      "https://publication.microtechsolutions.net.in/php/get/getCashFlowMonthlywise.php",
      {
        params: {
          fromdate: startDate,
          todate: endDate,
          accountGroup: accountGroup || "",

          // 🔥 ADD THIS
          CompanyId: activeCompany?.Id
        }
      }
    );

    console.log("API RESPONSE:", res.data);

    // ✅ SAFE DATA
    const apiRows = Array.isArray(res.data?.data)
      ? res.data.data
      : [];

    setRows(apiRows);

    return apiRows;

  } catch (error) {

    console.error("API ERROR", error);

    return [];

  }

};

  /* PRINT */
const handlePrint = async () => {
  setPrinting(true);

  toast.info("⏳ Generating report...", { autoClose: 1500 });

  const data = await fetchData();

  if (!data.length) {
    toast.error("❌ No Data Found!");
    setPrinting(false);
    return;
  }

  setTimeout(async () => {
    try {
      const element = reportRef.current;

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
      });

      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF("p", "mm", "a4");

      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);

      window.open(pdf.output("bloburl"), "_blank");

      toast.success("✅ Report Generated Successfully!");
    } catch (error) {
      toast.error("❌ Error generating report!");
    }

    setPrinting(false);
  }, 700);
};


  const handleClose = ()=>navigate(-1);

  return (

    <Box sx={{
      minHeight:"100vh",
      background:"linear-gradient(135deg,#eef2f7,#e3e8f0)",
      display:"flex",
      justifyContent:"center",
      pt:4
    }}>

<ToastContainer />

      <Box width={540}>

        

        <Typography variant="h5" fontWeight={600} textAlign="center" mb={2}>
          Cash Flow Monthwise
        </Typography>

        {/* PERIOD */}

        <Paper elevation={5} sx={{p:2.5,mb:2.5}}>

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
                InputLabelProps={{shrink:true}}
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
                InputLabelProps={{shrink:true}}
                onChange={(e)=>setEndDate(e.target.value)}
              />
            </Grid>

          </Grid>

        </Paper>

        {/* ACCOUNT GROUP */}

        <Paper elevation={5} sx={{p:2.5}}>

          <Box display="flex" gap={1} mb={1.5}>
            <AccountBalanceIcon color="primary"/>
            <Typography fontWeight={600}>Account Group</Typography>
          </Box>

         <Autocomplete
  options={Array.isArray(groups) ? groups : []}
  loading={loading}
  value={
    Array.isArray(groups)
      ? groups.find((g) => g.GroupName === accountGroup) || null
      : null
  }
  onChange={(e, val) => setAccountGroup(val?.GroupName || "")}
  getOptionLabel={(o) => o?.GroupName || ""}
  isOptionEqualToValue={(option, value) =>
    option?.GroupName === value?.GroupName
  }
  renderInput={(params) => (
    <TextField
      {...params}
      size="small"
      placeholder="Type to filter..."
      InputProps={{
        ...params.InputProps,
        endAdornment: (
          <>
            {loading && <CircularProgress size={20} />}
            {params.InputProps.endAdornment}
          </>
        ),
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

      {/* HIDDEN PRINT AREA */}

      <Box sx={{position:"absolute",top:"-10000px"}}>

        <div ref={reportRef}>

          <CashflowmonthwisePrint
  startDate={startDate}
  endDate={endDate}
  rows={rows}
  company={activeCompany}
/>

        </div>

      </Box>

    </Box>

  );

}