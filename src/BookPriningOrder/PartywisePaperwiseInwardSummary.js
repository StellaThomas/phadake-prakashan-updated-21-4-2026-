
import React, { useRef, useEffect, useState } from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Paper, Typography, Box, Button
} from '@mui/material';
import { Print as PrintIcon, ArrowBack as BackIcon } from '@mui/icons-material';
import dayjs from 'dayjs';
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useLocation } from "react-router-dom";

const PartywisePaperwiseInwardSummary = ({ reportData = [], params, title, onBack }) => {

  const reportRef = useRef();
  const location = useLocation();

  const [apiData, setApiData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeCompany, setActiveCompany] = useState(null);

  // ✅ COMPANY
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

  // ✅ PARAMS FIX
  const finalParams = params || location.state?.params || {
    startDate: "2025-04-01",
    endDate: "2026-03-31"
  };

 const finalTitle = "Partywise Paperwise Inward Summary";

  // ✅ FETCH DATA (YOUR STYLE)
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
            reportType: finalTitle,
            CompanyId: ""   // keep blank (no dependency)
          }
        }
      );

      console.log("FULL RESPONSE:", response.data);

      const fullData = Array.isArray(response.data.data)
        ? response.data.data
        : [];

      console.log("TOTAL RECORDS:", fullData.length);

      setApiData(fullData);

    } catch (error) {
      console.error("API Error:", error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ AUTO CALL
 useEffect(() => {
  if (finalParams?.startDate && finalParams?.endDate) {
    fetchData();
  }
}, [finalParams]);

  // ✅ FINAL DATA
  const finalData =
    reportData?.length > 0
      ? reportData
      : apiData;

  // ✅ PRINT (JSPDF)
  const handlePrint = () => {
    if (!finalData.length) {
      alert("No data");
      return;
    }

    const doc = new jsPDF();

    doc.setFontSize(14);
    doc.text(activeCompany?.CompanyName || "", 105, 10, { align: "center" });

    doc.setFontSize(10);
    doc.text(activeCompany?.Address1 || "", 105, 14, { align: "center" });

    doc.setFontSize(12);
    doc.text(finalTitle, 105, 20, { align: "center" });

    doc.text(
      `From ${finalParams.startDate} To ${finalParams.endDate}`,
      105,
      26,
      { align: "center" }
    );

    const columns = [
      "Name of the Press/Party",
      "Paper Size",
      "Paper Inward",
      "Reams"
    ];

    const rows = finalData.map(row => [
      row["Name of the Press/Party"],
      row["Paper Size"],
      row["Paper Inward (incl. Wastage)"],
      row["Reams"]
    ]);

    autoTable(doc, {
      head: [columns],
      body: rows,
      startY: 32,
      styles: { fontSize: 8 }
    });

    const url = doc.output("bloburl");
    window.open(url, "_blank");
  };

  const totalPages = 1;

  return (
    <Box sx={{ p: 2, bgcolor: '#f5f5f5', minHeight: '100vh' }}>

      {/* HEADER */}
      <Paper sx={{ p: 2, mb: 2, display: 'flex', justifyContent: 'space-between', maxWidth: '1000px', mx: 'auto' }}>
        <Button startIcon={<BackIcon />} onClick={onBack} variant="outlined">
          Back to Form
        </Button>

        <Typography variant="h6" fontWeight="bold">
          Inward Summary
        </Typography>

        <Button variant="contained" startIcon={<PrintIcon />} onClick={handlePrint}>
          Print PDF
        </Button>
      </Paper>

      {/* REPORT */}
      <Paper ref={reportRef} sx={{ p: '10mm', width: '210mm', mx: 'auto', minHeight: '297mm' }}>

        <Box sx={{ textAlign: "center", mb: 2 }}>

          <Typography fontWeight="bold">
            {activeCompany?.CompanyName || "Company Name"}
          </Typography>

          <Typography>
            {activeCompany?.Address1 || ""}
          </Typography>

          <Typography fontWeight="bold">
            {finalTitle}
          </Typography>

          <Typography>
            From {dayjs(finalParams.startDate).format('DD-MM-YY')} To {dayjs(finalParams.endDate).format('DD-MM-YY')}
          </Typography>

        </Box>

        <TableContainer>
          <Table size="small">

            <TableHead>
              <TableRow>
                <TableCell>Name of the Press/Party</TableCell>
                <TableCell>Paper Size</TableCell>
                <TableCell align="right">Paper Inward</TableCell>
                <TableCell align="right">Reams</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {finalData.length > 0 ? (
                finalData.map((row, index) => (
                  <TableRow key={index}>
                    <TableCell>{row["Name of the Press/Party"]}</TableCell>
                    <TableCell>{row["Paper Size"]}</TableCell>
                    <TableCell align="right">{row["Paper Inward (incl. Wastage)"]}</TableCell>
                    <TableCell align="right">{row["Reams"]}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} align="center">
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

export default PartywisePaperwiseInwardSummary;