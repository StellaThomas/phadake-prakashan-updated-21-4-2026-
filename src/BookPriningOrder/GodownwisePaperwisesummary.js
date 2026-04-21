

import React, { useRef, useEffect, useState } from 'react';
import {
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Typography, Box, Button, CircularProgress
} from '@mui/material';
import { Print as PrintIcon, ArrowBack as BackIcon } from '@mui/icons-material';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import dayjs from 'dayjs';
import axios from "axios";
import { useLocation } from "react-router-dom";

const GodownwisepaperReport = ({ onBack }) => {

  const location = useLocation();

  const [apiData, setApiData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [activeCompany, setActiveCompany] = useState(null);

  // ✅ COMPANY FROM LOCALSTORAGE
  useEffect(() => {
    const selected = localStorage.getItem("SelectedCompany");
    if (selected) {
      try {
        setActiveCompany(JSON.parse(selected));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // ✅ PARAMS
  const finalParams = location.state?.params || {
    startDate: "2025-04-01",
    endDate: "2026-03-31"
  };

  const finalTitle = "Godownwise Paperwise Summary";

  // ✅ FETCH API
// ✅ FINAL DATA
const finalData = apiData;

// ✅ SORT DATA
const sortedData = [...finalData].sort((a, b) => {
  const d1 = new Date(a["Date"].split("/").reverse().join("-"));
  const d2 = new Date(b["Date"].split("/").reverse().join("-"));
  return d1 - d2;
});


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
          reportType: "Godownwise Paperwise Summary",
          CompanyId: ""
        }
      }
    );

    const fullData = Array.isArray(response.data.data)
      ? response.data.data
      : [];

    console.log("TOTAL RECORDS:", fullData.length);

    const cleanData = fullData
      .filter(row => {
        const inward = Number(row["Inward Qty."]);
        const outward = Number(row["Outward Qty."]);
        return inward > 0 || outward > 0;
      })
      .map((item, index) => ({
        ...item,
        _id: `${item["Tr.Cd"]}-${item["DC No."]}-${index}`
      }));

    setApiData(cleanData);

  } catch (error) {
    console.error("API Error:", error);
  } finally {
    setLoading(false);
  }
};

// ✅ USE EFFECT
useEffect(() => {
  fetchData();
}, []);


// ✅ PRINT


  // ✅ PRINT WITH AUTOTABLE
  const handlePrint = () => {
  if (!sortedData.length) {
    alert("No Data");
    return;
  }

  setPrinting(true);

  const doc = new jsPDF();

  // HEADER
  doc.setFontSize(14);
  doc.text(activeCompany?.CompanyName || "", 105, 10, { align: "center" });

  doc.setFontSize(10);
  doc.text(activeCompany?.Address1 || "", 105, 15, { align: "center" });

  doc.setFontSize(12);
  doc.text(finalTitle, 105, 22, { align: "center" });

  doc.text(
    `From ${dayjs(finalParams.startDate).format("DD-MM-YYYY")} To ${dayjs(finalParams.endDate).format("DD-MM-YYYY")}`,
    105,
    28,
    { align: "center" }
  );

  // TABLE
  const columns = [
    "Tr.Cd",
    "DC No",
    "Date",
    "Particulars",
    "Bundles",
    "Inward Qty",
    "Outward Qty",
    "Unit"
  ];

  const rows = sortedData.map(row => [
    row["Tr.Cd"],
    row["DC No."],
    row["Date"],
    row["Particulars"],
    row["Bundles"],
    row["Inward Qty."],
    row["Outward Qty."],
    row["Unit"]
  ]);

  autoTable(doc, {
    head: [columns],
    body: rows,
    startY: 34,
    styles: { fontSize: 8 }
  });

  window.open(doc.output("bloburl"), "_blank");

  setPrinting(false);
};





  return (
    <Box sx={{ bgcolor: '#f0f2f5', minHeight: '100vh', p: 1 }}>

      {/* ACTION BAR */}
      <Paper sx={{ p: 1.5, mb: 1, maxWidth: '210mm', mx: 'auto', display: 'flex', justifyContent: 'space-between' }}>
        <Button startIcon={<BackIcon />} onClick={onBack} variant="outlined" size="small">
          Back to Form
        </Button>

        <Button
          variant="contained"
          size="small"
          startIcon={printing ? <CircularProgress size={16} color="inherit" /> : <PrintIcon />}
          onClick={handlePrint}
        >
          {printing ? "Printing..." : "Print PDF"}
        </Button>
      </Paper>

      {/* REPORT */}
      <Paper sx={{ width: '210mm', mx: 'auto', p: '10mm', bgcolor: 'white' }}>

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
            From {dayjs(finalParams.startDate).format('DD-MM-YYYY')} To {dayjs(finalParams.endDate).format('DD-MM-YYYY')}
          </Typography>
        </Box>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Tr.Cd</TableCell>
                <TableCell>DC No</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Particulars</TableCell>
                <TableCell>Bundles</TableCell>
                <TableCell align="right">Inward Qty</TableCell>
                <TableCell align="right">Outward Qty</TableCell>
                <TableCell>Unit</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {apiData.length > 0 ? (
                sortedData.map((row, i) => (
               <TableRow key={row._id}>
                    <TableCell>{row["Tr.Cd"]}</TableCell>
                    <TableCell>{row["DC No."]}</TableCell>
                    <TableCell>{row["Date"]}</TableCell>
                    <TableCell>{row["Particulars"]}</TableCell>
                    <TableCell>{row["Bundles"]}</TableCell>
                    <TableCell align="right">{row["Inward Qty."]}</TableCell>
                    <TableCell align="right">{row["Outward Qty."]}</TableCell>
                    <TableCell>{row["Unit"]}</TableCell>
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

export default GodownwisepaperReport;