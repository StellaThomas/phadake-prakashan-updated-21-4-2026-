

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
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import dayjs from "dayjs";

export default function TdsAndParty() {

  const [printing, setPrinting] = useState(false);

  const getFinancialYear = () => {

    const today = dayjs();
    const year = today.year();
    const month = today.month();

    if (month < 3) {
      return {
        start: `${year - 1}-04-01`,
        end: `${year}-03-31`
      };
    } else {
      return {
        start: `${year}-04-01`,
        end: `${year + 1}-03-31`
      };
    }

  };

  const fy = getFinancialYear();

  const [startDate, setStartDate] = useState(fy.start);
  const [endDate, setEndDate] = useState(fy.end);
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

  /* ===============================
     PRINT REPORT
  =============================== */
const handlePrint = async () => {

  // 🛑 COMPANY CHECK (IMPORTANT)
  if (!activeCompany?.Id) {
    alert("🏢 Please select company first!");
    return;
  }

  try {

    setPrinting(true);

    const response = await axios.get(
      "https://publication.microtechsolutions.net.in/php/get/getTDSandParty.php",
      {
        params: {
          fromdate: startDate,
          todate: endDate,

          // 🔥 CompanyId (Capital C)
          CompanyId: activeCompany?.Id
        }
      }
    );

    console.log("API RESPONSE:", response.data);

    const rows = Array.isArray(response?.data?.data)
      ? response.data.data
      : [];

    // 🔴 No data check (optional but good)
    if (!rows.length) {
      alert("❌ No data found!");
      return;
    }

    generatePDF(rows, activeCompany);

  } catch (error) {

    console.error("API Error:", error);

    alert("❌ API connection failed");

  } finally {

    setPrinting(false);

  }

};

  /* ===============================
     GENERATE PDF
  =============================== */

  const generatePDF = (rows, activeCompany) => {

    const doc = new jsPDF("p", "mm", "a4");

    const tableRows = rows.map((r) => [
      r.SrNo || "",
      r.PartyName || "",
      r.Amount || "",
      r.TDS || ""
    ]);

    autoTable(doc, {

      startY: 35,

      head: [[
        "Sr No",
        "Name of the Party",
        "Amount credited",
        "TDS Deducted"
      ]],

      body: tableRows,

      styles: {
        fontSize: 9
      },

      columnStyles: {
        0: { halign: "center", cellWidth: 20 },
        1: { halign: "left", cellWidth: 90 },
        2: { halign: "right", cellWidth: 40 },
        3: { halign: "right", cellWidth: 40 }
      },
didDrawPage: function () {

  const companyName = activeCompany?.CompanyName || "Company Name";
  const companyId = activeCompany?.Id || "";

  // ✅ Company ID + Name
  doc.setFontSize(14);
 doc.text(
  companyName.toUpperCase(),
  105,
  10,
  { align: "center" }
);

  // ✅ Address (optional)
  doc.setFontSize(10);
  doc.text(
    activeCompany?.Address1 || "",
    105,
    15,
    { align: "center" }
  );

  // ✅ Title
  doc.setFontSize(12);
  doc.text(
    "TDS & Party Report",
    105,
    22,
    { align: "center" }
  );

  // ✅ Date
  doc.setFontSize(10);
  doc.text(
    `From ${startDate} to ${endDate}`,
    105,
    28,
    { align: "center" }
  );

  // ✅ Line
  doc.line(10, 32, 200, 32);

}

    });

    window.open(doc.output("bloburl"), "_blank");

  };


  const handleClose = () => window.history.back();


  return (

    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg,#eef2f7,#e3e8f0)",
        display: "flex",
        justifyContent: "center",
        pt: 4
      }}
    >

      <Box width={520}>

        <Typography
          variant="h5"
          fontWeight={600}
          textAlign="center"
          mb={2}
        >
          TDS & Party Report
        </Typography>

        <Paper sx={{ p: 3, borderRadius: 2 }}>

          <Typography fontWeight={600} mb={2}>
            Period
          </Typography>

          <Grid container spacing={2}>

            <Grid item xs={6}>
              <TextField
                label="Start Date"
                type="date"
                size="small"
                fullWidth
                value={startDate}
                onChange={(e)=>setStartDate(e.target.value)}
                InputLabelProps={{ shrink:true }}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                label="End Date"
                type="date"
                size="small"
                fullWidth
                value={endDate}
                onChange={(e)=>setEndDate(e.target.value)}
                InputLabelProps={{ shrink:true }}
              />
            </Grid>

          </Grid>

        </Paper>


        <Box display="flex" justifyContent="center" gap={3} mt={3}>

          <Button
            variant="contained"
            startIcon={
              printing
              ? <CircularProgress size={18} color="inherit"/>
              : <PrintIcon/>
            }
            onClick={handlePrint}
            disabled={printing}
            sx={{ minWidth:160 }}
          >
            {printing ? "Generating PDF..." : "Print Report"}
          </Button>


          <Button
            variant="contained"
            color="error"
            startIcon={<CloseIcon/>}
            onClick={handleClose}
            sx={{ minWidth:120 }}
          >
            Close
          </Button>

        </Box>

      </Box>

    </Box>

  );

}
