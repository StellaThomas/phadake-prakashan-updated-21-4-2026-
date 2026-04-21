

import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  CircularProgress
} from "@mui/material";

import PrintIcon from "@mui/icons-material/Print";
import CloseIcon from "@mui/icons-material/Close";

import axios from "axios";
import dayjs from "dayjs";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function SalesReturnCreditNoteRegister() {

  const [loading,setLoading] = useState(false);
  const [printing,setPrinting] = useState(false);

  const getFinancialYear = () => {

    const today = dayjs();
    const year = today.year();
    const month = today.month();

    if(month < 3){
      return {
        start:`${year-1}-04-01`,
        end:`${year}-03-31`
      };
    }

    return {
      start:`${year}-04-01`,
      end:`${year+1}-03-31`
    }

  }

  const fy = getFinancialYear();

  const [startDate,setStartDate] = useState(fy.start);
  const [endDate,setEndDate] = useState(fy.end);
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


  /* FETCH REPORT */

 const fetchReport = async () => {

  try {

    // 🛑 COMPANY CHECK (IMPORTANT)
    if (!activeCompany?.Id) {
      console.warn("Company not selected");
      return {};
    }

    setLoading(true);

    const response = await axios.get(
      "https://publication.microtechsolutions.net.in/php/get/getSalesReturnCreditNoteRegister.php",
      {
        params: {
          fromdate: startDate,
          todate: endDate,

          // 🔥 ADD THIS
          CompanyId: activeCompany?.Id
        }
      }
    );

    console.log("API RESPONSE:", response.data);

    // ✅ SAFE DATA
    const data = response.data || {};

    return data;

  } catch (err) {

    console.error("API ERROR:", err);

    return {};

  } finally {

    setLoading(false);

  }

};


  /* GROUP BY DATE */

  const groupByDate = (rows)=>{

    const grouped = {};

    rows.forEach(row=>{

      if(!row.Date) return;

      if(!grouped[row.Date]){
        grouped[row.Date] = [];
      }

      grouped[row.Date].push(row);

    })

    return grouped;

  }


  /* PRINT */
const handlePrint = async () => {

  setPrinting(true);

  toast.info("⏳ Generating report...");

  try {

    const res = await fetchReport();

    const rows = res.data || [];

    if (!rows.length) {
      toast.error("❌ No Data Found!");
      setPrinting(false);
      return;
    }

    const grouped = groupByDate(rows);

    const pdf = new jsPDF("p", "mm", "a4");

    const formatDate = (d) => dayjs(d, "DD-MM-YYYY").format("DD MMM YYYY");

    /* HEADER */
    const drawHeader = () => {

      const name = activeCompany?.CompanyName || "Company Name";
      const address = activeCompany?.Address1 || "";

      pdf.setFontSize(14);
      pdf.text(name, 105, 10, { align: "center" });

      pdf.setFontSize(11);
      pdf.text(address, 105, 16, { align: "center" });

      pdf.setFontSize(12);
      pdf.text("Sales Return Credit Note Register", 105, 22, { align: "center" });

      pdf.setFontSize(9);
      pdf.text(`From ${startDate} to ${endDate}`, 105, 27, { align: "center" });
    };

    const tableBody = [];

    Object.keys(grouped).forEach(date => {

      const dateRows = grouped[date];

      tableBody.push([
        {
          content: formatDate(date),
          colSpan: 5,
          styles: { fontStyle: "bold", fillColor: [245, 245, 245] }
        }
      ]);

      dateRows
        .filter(r => !r.Account_Name.includes("DAY TOTAL"))
        .forEach(r => {
          tableBody.push([
            r.Entry_No,
            r.Account_Name,
            r.Particulars,
            r.Debit,
            r.Credit
          ]);
        });

      const dayTotal = dateRows.find(r => r.Account_Name === "**DAY TOTAL**");

      if (dayTotal) {
        tableBody.push([
          {
            content: "Day Total",
            colSpan: 4,
            styles: { halign: "right", fontStyle: "bold" }
          },
          {
            content: dayTotal.Credit,
            styles: { halign: "right", fontStyle: "bold" }
          }
        ]);
      }

    });

   autoTable(pdf, {
  startY: 35,
  margin: { top: 35, left: 14, right: 14 },

  head: [["Entry No", "Account Name", "Particulars", "Debit", "Credit"]],

  body: tableBody,

  styles: {
    fontSize: 8,
    cellPadding: 2,
    textColor: [0, 0, 0]   // 🔥 BLACK TEXT
  },

  headStyles: {
    fillColor: [220, 220, 220],
    textColor: [0, 0, 0],  // 🔥 IMPORTANT
    fontStyle: "bold",
    halign: "center"
  },

  didDrawPage: () => drawHeader()
});

    window.open(pdf.output("bloburl"), "_blank");

    toast.success("✅ Report Generated Successfully!");

  } catch (err) {
    console.error(err);
    toast.error("❌ Error generating report");
  }

  setPrinting(false);
};


  const handleClose = ()=>{

    window.history.back();

  }


  return(

    <Box
    sx={{
      minHeight:"100vh",
      background:"linear-gradient(135deg,#eef2f7,#e3e8f0)",
      display:"flex",
      justifyContent:"center",
      pt:4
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

      <Box width={520}>

        <Typography
        variant="h5"
        textAlign="center"
        fontWeight={600}
        mb={2}
        >
          Sales Return Credit Note Register
        </Typography>


        <Paper sx={{p:3}} elevation={5}>

          <Typography fontWeight={600} mb={2}>
            Period
          </Typography>

          <Grid container spacing={2}>

            <Grid item xs={6}>
              <TextField
              label="Start Date"
              type="date"
              fullWidth
              size="small"
              value={startDate}
              onChange={(e)=>setStartDate(e.target.value)}
              InputLabelProps={{shrink:true}}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
              label="End Date"
              type="date"
              fullWidth
              size="small"
              value={endDate}
              onChange={(e)=>setEndDate(e.target.value)}
              InputLabelProps={{shrink:true}}
              />
            </Grid>

          </Grid>

        </Paper>


        <Box
        display="flex"
        justifyContent="center"
        gap={3}
        mt={3}
        >

          <Button
          variant="contained"
          startIcon={
            printing ?
            <CircularProgress size={18} color="inherit"/> :
            <PrintIcon/>
          }
          onClick={handlePrint}
          disabled={printing || loading}
          >
            {printing ? "Generating PDF..." : "Print Report"}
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

    </Box>

  )

}