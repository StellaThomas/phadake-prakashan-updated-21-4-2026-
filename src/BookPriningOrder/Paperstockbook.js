


import React, { useEffect, useState } from 'react';
import {
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Typography, Box, Button
} from '@mui/material';
import { Print as PrintIcon, ArrowBack as BackIcon } from '@mui/icons-material';
import dayjs from 'dayjs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import axios from "axios";
import { useLocation } from "react-router-dom";

const PaperStockBook = ({ onBack }) => {

  const location = useLocation();

  const [apiData, setApiData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeCompany, setActiveCompany] = useState(null);

  // ✅ COMPANY FROM LOCAL STORAGE
  useEffect(() => {
    const selected = localStorage.getItem("SelectedCompany");
    if (selected) {
      setActiveCompany(JSON.parse(selected));
    }
  }, []);

  // ✅ PARAMS
  const finalParams = location.state?.params || {
    startDate: "2025-04-01",
    endDate: "2026-03-31"
  };

  const finalTitle = "Paper Stock Book";

  // ✅ FETCH DATA
  const fetchData = async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        "https://publication.microtechsolutions.net.in/php/get/getBookPrintingOrder.php",
        {
          params: {
            startdate: finalParams.startDate,
            enddate: finalParams.endDate,
            pressname: "",
            papersize: "",
            bookname: "",
            reportType: "Paper Stock Book",
            CompanyId: ""
          }
        }
      );

     const fullData = Array.isArray(response.data.data)
  ? response.data.data
  : [];

console.log("ORIGINAL RECORDS:", fullData.length);

// ✅ REMOVE DUPLICATES

const cleanData = fullData.filter(row => {
  const inward = Number(row["Bundles Inward Qty."]);
  const outward = Number(row["Outward Qty."]);

 return (
  Number(row["Bundles Inward Qty."] || 0) > 0 ||
  Number(row["Outward Qty."] || 0) > 0
);
});

setApiData(cleanData);




    } catch (error) {
      console.error("API Error:", error);
    } finally {
      setLoading(false);
    }
  };



 useEffect(() => {
  fetchData();
}, [finalParams]);


const sortedData = [...apiData].sort((a, b) => {
  const d1 = new Date(a["Date"].split("/").reverse().join("-"));
  const d2 = new Date(b["Date"].split("/").reverse().join("-"));
  return d1 - d2;
});

  // ✅ PRINT FUNCTION (AUTOTABLE)
  const handlePrint = () => {

    if (!apiData.length) {
      alert("No Data Found");
      return;
    }

    const doc = new jsPDF();

    // HEADER
    doc.setFontSize(14);
    doc.text(activeCompany?.CompanyName || "", 105, 10, { align: "center" });

    doc.setFontSize(10);
    doc.text(activeCompany?.Address1 || "", 105, 15, { align: "center" });

    doc.setFontSize(12);
    doc.text(finalTitle, 105, 22, { align: "center" });

    doc.text(
      `From ${finalParams.startDate} To ${finalParams.endDate}`,
      105,
      28,
      { align: "center" }
    );

    // TABLE
    const columns = [
      "Tr.Cd",
      "Gdn.",
      "DC No.",
      "Date",
      "Particulars",
      "Bundles Inward Qty.",
      "Outward Qty.",
      "Balance"
    ];

  const rows = sortedData.map(row => [
      row["Tr.Cd"],
      row["Gdn."],
      row["DC No."],
      row["Date"],
      row["Particulars"],
      row["Bundles Inward Qty."],
      row["Outward Qty."],
      row["Balance"]
    ]);

    autoTable(doc, {
      head: [columns],
      body: rows,
      startY: 34,
      styles: { fontSize: 8 }
    });

    window.open(doc.output("bloburl"), "_blank");
  };




  return (
    <Box sx={{ p: 2, bgcolor: '#f5f5f5', minHeight: '100vh' }}>

      {/* ACTION BAR */}
      <Paper sx={{ p: 2, mb: 2, display: 'flex', justifyContent: 'space-between', maxWidth: '1000px', mx: 'auto' }}>
        <Button startIcon={<BackIcon />} onClick={onBack} variant="outlined">
          Back to Form
        </Button>

        <Button variant="contained" startIcon={<PrintIcon />} onClick={handlePrint}>
          Print PDF
        </Button>
      </Paper>

      {/* REPORT UI */}
      <Paper sx={{ p: '10mm', width: '210mm', mx: 'auto', minHeight: '297mm' }}>

        <Box textAlign="center" mb={2}>
          <Typography fontWeight="bold">
            {activeCompany?.CompanyName}
          </Typography>

          <Typography>
            {activeCompany?.Address1}
          </Typography>

          <Typography fontWeight="bold">
            {finalTitle}
          </Typography>

          <Typography>
            From {dayjs(finalParams.startDate).format('DD-MM-YYYY')}
            {" "}To{" "}
            {dayjs(finalParams.endDate).format('DD-MM-YYYY')}
          </Typography>

          <Typography mt={1}>
            Total Records: {apiData.length}
          </Typography>
        </Box>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Tr.Cd</TableCell>
                <TableCell>Gdn.</TableCell>
                <TableCell>DC No.</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Particulars</TableCell>
                <TableCell>Bundles Inward Qty.</TableCell>
                <TableCell>Outward Qty.</TableCell>
                <TableCell>Balance</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {apiData.length > 0 ? (
                sortedData.map((row, i) => (
                 <TableRow key={`${row["Tr.Cd"]}-${row["DC No."]}-${row["Date"]}`}>
                    <TableCell>{row["Tr.Cd"]}</TableCell>
                    <TableCell>{row["Gdn."]}</TableCell>
                    <TableCell>{row["DC No."]}</TableCell>
                    <TableCell>{row["Date"]}</TableCell>
                    <TableCell>{row["Particulars"]}</TableCell>
                    <TableCell>{row["Bundles Inward Qty."]}</TableCell>
                    <TableCell>{row["Outward Qty."]}</TableCell>
                    <TableCell>{row["Balance"]}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    {loading ? "Loading..." : "No Data Found"}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>

          </Table>
        </TableContainer>

      </Paper>
    </Box>
  );
};

export default PaperStockBook;