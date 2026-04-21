
import React, { useState, useEffect, useRef } from "react";

import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  MenuItem,
  RadioGroup,
  FormControlLabel,
  Radio,
  Grid,
  CircularProgress
} from "@mui/material";

import DateRangeIcon from "@mui/icons-material/DateRange";
import PrintIcon from "@mui/icons-material/Print";
import CloseIcon from "@mui/icons-material/Close";

import dayjs from "dayjs";
import axios from "axios";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";


import TDSCertificatePrint from "./TDSCertificatePrint";

export default function TDSCertificate() {

  const reportRef = useRef(null);

  const [printing, setPrinting] = useState(false);
  const [rows, setRows] = useState([]);

  const [startDate,setStartDate] = useState("");
  const [endDate,setEndDate] = useState("");

  const [party,setParty] = useState("");
  const [showBooks,setShowBooks] = useState("yes");

  const [partyList,setPartyList] = useState([]);
  const [loading,setLoading] = useState(true);
  const [activeCompany, setActiveCompany] = useState(null);
  const [availableList, setAvailableList] = useState([]);
  const [selectedList, setSelectedList] = useState([]); 

  /* ===============================
     FINANCIAL YEAR
  =============================== */

  const getFinancialYear = () => {

    const today = dayjs();
    const year = today.year();
    const month = today.month();

    if (month < 3) {
      return {
        start:`${year-1}-04-01`,
        end:`${year}-03-31`
      };
    } else {
      return {
        start:`${year}-04-01`,
        end:`${year+1}-03-31`
      };
    }

  };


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


  useEffect(()=>{

    const fy = getFinancialYear();

    setStartDate(fy.start);
    setEndDate(fy.end);

  },[]);

  /* ===============================
     LOAD PARTY LIST
  =============================== */
  const fetchAccounts = async () => {

  if (!activeCompany?.Id) return;

  try {

    const res = await axios.get(
      `https://publication.microtechsolutions.net.in/php/Accountget.php?companyId=${activeCompany.Id}`
    );

    console.log("API:", res.data);

    const data = Array.isArray(res.data?.data)
      ? res.data.data
      : [];

    setPartyList(data);   // ✅ USE THIS ONLY

  } catch (error) {
    console.error("API Error:", error);
  }

};

  /* ===============================
     FETCH DATA
  =============================== */

  const fetchData = async () => {

  try {

    // 🛑 COMPANY CHECK (IMPORTANT)
    if (!activeCompany?.Id) {
      console.warn("Company not selected");
      return [];
    }

    const res = await axios.get(
      "https://publication.microtechsolutions.net.in/php/get/getTDSCertificate.php",
      {
        params: {
          fromdate: startDate,
          todate: endDate,
          showBooks: showBooks,
          party: party || "",                 // 🔥 ensure id
          CompanyId: activeCompany?.Id        // 🔥 ADD THIS
        }
      }
    );

    console.log("API RESPONSE:", res.data);

    // ✅ SAFE DATA
    const apiRows = Array.isArray(res.data)
      ? res.data
      : Array.isArray(res.data?.data)
      ? res.data.data
      : [];

    setRows(apiRows);

    return apiRows;

  } catch (err) {

    console.error("API Error", err);

    setRows([]);

    return [];

  }
};

  /* ===============================
     PRINT
  =============================== */
const handlePrint = async () => {

  if (!party) {
  toast.warning("⚠️ Please select a party first!", {
    position: "top-right",
    autoClose: 3000,
    theme: "colored"
  });
  return;
}

  try {

    setPrinting(true);

    const apiRows = await fetchData();

    if (apiRows.length === 0) {

      toast.info("📭 No data found for selected filters!", {
        position: "top-right",
        autoClose: 3000,
        theme: "colored"
      });

      return;
    }

    setTimeout(async () => {

      const element = reportRef.current;

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true
      });

      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF("p", "mm", "a4");

      const imgWidth = 210;
      const imgHeight = canvas.height * imgWidth / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);

      window.open(pdf.output("bloburl"), "_blank");

    }, 800);

  } catch (error) {

    console.error("PDF Error", error);

    toast.error("❌ Error generating report!", {
      position: "top-right",
      autoClose: 3000,
      theme: "colored"
    });

  } finally {

    setPrinting(false);

  }

};

  

  const handleClose = ()=>window.history.back();

  /* ===============================
     GET SELECTED PARTY NAME
  =============================== */

 const selectedPartyName =
  partyList.find(p => p.Id === party)?.AccountName || "";

  return(

    <Box sx={{
      minHeight:"100vh",
      background:"linear-gradient(135deg,#eef2f7,#e3e8f0)",
      display:"flex",
      justifyContent:"center",
      pt:4
    }}>

      <ToastContainer
  position="top-right"
  autoClose={3000}
  theme="colored"
/>

      <Box width={540}>

        <Typography variant="h5" fontWeight={600} textAlign="center" mb={2}>
          TDS Certificate
        </Typography>

        {/* PERIOD */}

        <Paper elevation={5} sx={{p:2.5,mb:2}}>

          <Box display="flex" gap={1} mb={1}>
            <DateRangeIcon color="primary"/>
            <Typography fontWeight={600}>Period</Typography>
          </Box>

          <Grid container spacing={2}>

            <Grid item xs={6}>
              <TextField
                label="Start Date"
                type="date"
                fullWidth
                size="small"
                value={startDate}
                InputLabelProps={{shrink:true}}
                onChange={(e)=>setStartDate(e.target.value)}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                label="End Date"
                type="date"
                fullWidth
                size="small"
                value={endDate}
                InputLabelProps={{shrink:true}}
                onChange={(e)=>setEndDate(e.target.value)}
              />
            </Grid>

          </Grid>

        </Paper>

        {/* SHOW BOOKS */}

        <Paper elevation={5} sx={{p:2.5,mb:2}}>

          <Typography fontWeight={600}>
            Show Books ?
          </Typography>

          <RadioGroup
            row
            value={showBooks}
            onChange={(e)=>setShowBooks(e.target.value)}
          >

            <FormControlLabel value="yes" control={<Radio/>} label="Yes"/>
            <FormControlLabel value="no" control={<Radio/>} label="No"/>

          </RadioGroup>

        </Paper>

        {/* PARTY */}

        <Paper elevation={5} sx={{p:2.5}}>

          <Typography fontWeight={600}>
            Party
          </Typography>

          <TextField
            select
            fullWidth
            size="small"
            value={party}
          onChange={(e)=> {
  const value = e.target.value;
  setParty(value === "" ? "" : Number(value));
}}
          >

            <MenuItem value="">
              Select Party
            </MenuItem>

            {loading
              ?
              <MenuItem disabled>
                <CircularProgress size={18}/>
              </MenuItem>
              :
              partyList.map((p)=>(
               <MenuItem key={p.Id} value={p.Id}>
  {p.AccountName}
</MenuItem>
              ))
            }

          </TextField>

        </Paper>

        {/* BUTTONS */}

        <Box display="flex" justifyContent="center" gap={2} mt={3}>

          <Button
            variant="contained"
            startIcon={<PrintIcon/>}
            onClick={handlePrint}
            disabled={printing}
          >
            {printing?"Generating PDF...":"Print Report"}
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

      <Box sx={{position:"absolute",top:"-10000px",left:"-10000px"}}>

        <div ref={reportRef} style={{width:"210mm"}}>

          <TDSCertificatePrint
            startDate={startDate}
            endDate={endDate}
            party={selectedPartyName}
            rows={rows}
          />

        </div>

      </Box>

    </Box>

  );

}


























