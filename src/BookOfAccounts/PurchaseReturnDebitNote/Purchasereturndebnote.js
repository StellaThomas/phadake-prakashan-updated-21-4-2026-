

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
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function PurchaseReturnDebitNoteRegister() {

  const [printing, setPrinting] = useState(false);

  /* ===============================
     FINANCIAL YEAR
  =============================== */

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

      toast.success(`🏢 ${parsed.CompanyName} Loaded`);
    } catch (e) {
      console.error("Company parse error", e);
      toast.error("❌ Company Load Failed");
    }
  } else {
    toast.warning("⚠️ No Company Selected");
  }
}, []);


  /* ===============================
     PRINT REPORT
  =============================== */
 const handlePrint = async () => {

  // 🛑 COMPANY CHECK (IMPORTANT)
  if (!activeCompany?.Id) {
    toast.error("🏢 Please select company first!", {
      icon: "⚠️"
    });
    return;
  }

  setPrinting(true);

  // 🔹 Loading Toast
  toast.info("⏳ Generating report...", {
    icon: "📄"
  });

  try {

    const response = await axios.get(
      "https://publication.microtechsolutions.net.in/php/get/getPurchaseReturnDebitNote.php",
      {
        params: {
          fromdate: startDate,
          todate: endDate,

          CompanyId: activeCompany?.Id
        }
      }
    );

    console.log("API RESPONSE:", response.data);

    const rows = response?.data?.data || [];
    const totalDebit = response?.data?.totalDebits || "0.00";

    // 🔴 No Data Check
    if (!rows.length) {
      toast.error("❌ No Data Found!", {
        icon: "⚠️"
      });
      setPrinting(false);
      return;
    }

    // 🔹 Generate PDF
    generatePDF(rows, totalDebit);

    // ✅ Success Toast
    toast.success("✅ Report Generated Successfully!", {
      icon: "🎉"
    });

  } catch (error) {

    console.error("API ERROR:", error);

    toast.error("❌ API connection failed!", {
      icon: "🚫"
    });

  }

  setPrinting(false);
};


  /* ===============================
     GENERATE PDF
  =============================== */

 const generatePDF = (rows, totalDebit) => {

  const doc = new jsPDF("p", "mm", "a4");

  const bodyRows = rows
    .filter(r => r.Account_Name !== "**TOTAL**")
    .map((r, index) => [
      index + 1,
      r.Account_Name || "",
      r.Particulars || "",
      r.Debit || "",
      r.Credit || ""
    ]);

  autoTable(doc, {

    startY: 40,

    margin: {
      top: 35
    },

    head: [[
      "Entry No / Ref.No",
      "Account Name",
      "Particulars",
      "Debit",
      "Credit"
    ]],

    body: bodyRows,

    styles: {
      fontSize: 9
    },

    columnStyles: {
      0: { cellWidth: 30 },
      1: { cellWidth: 55 },
      2: { cellWidth: 65 },
      3: { halign: "right", cellWidth: 20 },
      4: { halign: "right", cellWidth: 20 }
    },
didDrawPage: function () {

  const companyName = activeCompany?.CompanyName || "Company Name";
  const address = activeCompany?.Address1 || "";

 doc.setFontSize(14);
doc.text(companyName.toUpperCase(), 105, 10, { align: "center" });

 doc.setFontSize(11);
doc.text(address, 105, 16, { align: "center" });

  doc.setFontSize(12);
  doc.text("Purchase Return Debit Note", 105, 22, { align: "center" });

  doc.setFontSize(10);
  doc.text(`From ${startDate} to ${endDate}`, 105, 28, { align: "center" });

  doc.setLineWidth(0.3);
  doc.line(10, 32, 200, 32);
}

  });

  const finalY = doc.lastAutoTable.finalY + 8;

  doc.setFontSize(10);

  doc.text("Day Total", 140, finalY);
  doc.text(totalDebit.toString(), 195, finalY, { align: "right" });

  doc.text("Grand Total", 140, finalY + 6);
  doc.text(totalDebit.toString(), 195, finalY + 6, { align: "right" });

  window.open(doc.output("bloburl"));

};

  


  const handleClose = () => window.history.back();


  /* ===============================
     UI
  =============================== */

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
          fontWeight={600}
          textAlign="center"
          mb={2}
        >
          Purchase Return Debit Note Register
        </Typography>


        <Paper elevation={5} sx={{ p: 3, borderRadius: 2 }}>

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
                InputLabelProps={{ shrink: true }}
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
                InputLabelProps={{ shrink: true }}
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

  );

}