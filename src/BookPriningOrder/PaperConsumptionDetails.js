

import React, { useRef, useState, useEffect } from 'react';
import { Box, Typography, Paper, Table, TableHead, TableRow, TableCell, TableBody, Button, TableContainer } from '@mui/material';
import { Print as PrintIcon, ArrowBack as BackIcon } from '@mui/icons-material';
import dayjs from 'dayjs';
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import html2canvas from 'html2canvas';
import axios from 'axios';

const PaperConsumptionDetails = ({ params, onBack }) => {
  const reportRef = useRef();
  const [printing, setPrinting] = useState(false);
  const [reportData, setReportData] = useState([]);
  const [activeCompany, setActiveCompany] = useState(null);

  // ✅ FINANCIAL YEAR AUTO
  const today = dayjs();
  const currentYear = today.month() >= 3 ? today.year() : today.year() - 1;

  const startDate = dayjs(`${currentYear}-04-01`);
  const endDate = dayjs(`${currentYear + 1}-03-31`);

  // ✅ API CALL (MAIN FIX 🔥)
  useEffect(() => {
    fetchData();
  }, []);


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





  const fetchData = async () => {
    try {
      const response = await axios.get(
        "https://publication.microtechsolutions.net.in/php/get/getBookPrintingOrder.php",
        {
          params: {
          startdate: "2025-05-01",
           enddate: "2026-03-01",
            pressname: "",
            papersize: "",
            bookname: "",
            reportType: "Paper Consumption Details",
            CompanyId: ""
          }
        }
      );

      console.log("API DATA:", response.data);

      // ✅ IMPORTANT
      setReportData(response.data.data || []);

    } catch (error) {
      console.error("API Error:", error);
    }
  };

  // ✅ GROUP DATA
  const groupedData = reportData.reduce((acc, row) => {
    const key = row["Order No."] || row["Particulars / Book Name"];
    if (!acc[key]) acc[key] = [];
    acc[key].push(row);
    return acc;
  }, {});

  // ✅ PRINT FUNCTION
  const handlePrint = () => {
  if (reportData.length === 0) {
    alert("No data to print");
    return;
  }

  const doc = new jsPDF("p", "mm", "a4");

  // ✅ HEADER FUNCTION
  const addHeader = () => {
    doc.setFontSize(14);
    doc.text(
      activeCompany
        ? `${activeCompany.CompanyName}, ${activeCompany.Address1}`
        : "No Company Selected",
      105,
      10,
      { align: "center" }
    );

    doc.setFontSize(12);
    doc.text("Paper Consumption Details", 105, 16, { align: "center" });

    doc.text(
      `From ${startDate.format("DD-MM-YYYY")} to ${endDate.format("DD-MM-YYYY")}`,
      105,
      22,
      { align: "center" }
    );
  };

  const tableData = [];

  Object.entries(groupedData).forEach(([key, rows]) => {
    rows.forEach((row) => {
      tableData.push([
        row["Trans. Dt."] || "",
        row["Order No."] || "",
        row["Book Cd"] || "",
        row["Particulars / Book Name"] || "",
        row["Consum."] || ""
      ]);
    });

    const total = rows.reduce(
      (sum, r) => sum + (parseFloat(r["Consum."]) || 0),
      0
    );

    tableData.push(["", "", "", "Total", total]);
  });

  autoTable(doc, {
    startY: 28,
    head: [["Trans. Dt.", "Order No.", "Book Cd", "Particulars", "Consum."]],
    body: tableData,

    didDrawPage: () => {
      addHeader();
    },

    styles: {
      fontSize: 9,
      cellPadding: 2
    },

    headStyles: {
      fillColor: [220, 220, 220],
      textColor: 0,
      halign: "center"
    },

    columnStyles: {
      4: { halign: "right" }
    }
  });

  // ✅ OPEN IN NEW TAB (NOT DOWNLOAD)
  window.open(doc.output("bloburl"), "_blank");
};

  return (
    <Box sx={{ p: 2 }}>
      
      {/* HEADER */}
      <Paper sx={{ p: 1, mb: 2, display: 'flex', justifyContent: 'space-between' }}>
        <Button startIcon={<BackIcon />} onClick={onBack}>Back</Button>
        <Typography fontWeight="bold">Paper Consumption Details</Typography>
        <Button variant="contained" onClick={handlePrint} startIcon={<PrintIcon />}>
          Print PDF
        </Button>
      </Paper>

      {/* NO DATA */}
      {reportData.length === 0 ? (
        <Typography align="center">Loading or No Data Found...</Typography>
      ) : (

      <TableContainer component={Paper}>
        <Box ref={reportRef}>

          {/* TITLE */}
        <Box textAlign="center" mb={2}>
  <Typography fontWeight="bold">
    {activeCompany 
      ? `${activeCompany.CompanyName}, ${activeCompany.Address1}` 
      : "No Company Selected"}
  </Typography>

  <Typography fontWeight="bold">
    Paper Consumption Details
  </Typography>

  <Typography>
    From {startDate.format("DD-MM-YYYY")} to {endDate.format("DD-MM-YYYY")}
  </Typography>
</Box>

          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Trans. Dt.</TableCell>
                <TableCell>Order No.</TableCell>
                <TableCell>Book Cd</TableCell>
                <TableCell>Particulars</TableCell>
                <TableCell align="right">Consum.</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {Object.entries(groupedData).map(([key, rows]) => {
                const total = rows.reduce(
                  (sum, r) => sum + (parseFloat(r["Consum."]) || 0),
                  0
                );

                return (
                  <React.Fragment key={key}>
                    {rows.map((row, i) => (
                      <TableRow key={i}>
                        <TableCell>{row["Trans. Dt."]}</TableCell>
                        <TableCell>{row["Order No."]}</TableCell>
                        <TableCell>{row["Book Cd"]}</TableCell>
                        <TableCell>{row["Particulars / Book Name"]}</TableCell>
                        <TableCell align="right">{row["Consum."]}</TableCell>
                      </TableRow>
                    ))}

                    <TableRow>
                      <TableCell colSpan={4} align="right"><b>Total</b></TableCell>
                      <TableCell align="right"><b>{total}</b></TableCell>
                    </TableRow>
                  </React.Fragment>
                );
              })}
            </TableBody>
          </Table>

        </Box>
      </TableContainer>
      )}
    </Box>
  );
};

export default PaperConsumptionDetails;