
import React, { useRef, useState, useEffect } from 'react';
import axios from "axios"; // ✅ ADDED
import { useLocation } from "react-router-dom";
import { 
  Box, Typography, Paper, Table, TableBody, TableCell, 
  TableContainer, TableHead, TableRow, Button, CircularProgress 
} from "@mui/material";
import { Print as PrintIcon, ArrowBack as BackIcon } from '@mui/icons-material';
import jsPDF from 'jspdf';
import autoTable from "jspdf-autotable";
import dayjs from "dayjs";

function PartywisePaperwisePaperOutward({ reportData = [], params, onBack, title }) {

  const location = useLocation();

  // ✅ STATE FOR API DATA
  const [apiData, setApiData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeCompany, setActiveCompany] = useState(null);

const finalParams = params || location.state?.params || {
  startDate: "2025-04-01",
  endDate: "2026-03-31"
};

  const finalTitle = title || location.state?.title || "Partywise Paperwise Outward Summary";

  // ✅ FETCH DATA (YOUR CODE ADDED)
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
            reportType: "Partywise Paperwise Outward Summary",
            CompanyId: ""
          }
        }
      );

      console.log("FULL RESPONSE:", response.data);
      console.log("RESPONSE DATA LENGTH:", response.data.data.length);
      console.log("RESPONSE DATA:", response.data.data);

      const fullData = Array.isArray(response.data.data)
        ? response.data.data
        : [];

      console.log("TOTAL RECORDS:", fullData.length);
const cleanData = fullData.filter(row => {
  const qty = Number(row["Qty"]);

  return (
    !isNaN(qty) &&
    qty > 0 &&
    row["Party / Paper"] &&
    typeof row["Party / Paper"] === "string" &&
    !row["Party / Paper"].toLowerCase().includes("unknown")
  );
});

setApiData(cleanData);

    } catch (error) {
      console.error("API Error:", error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ AUTO CALL API
 useEffect(() => {
  if (finalParams?.startDate && finalParams?.endDate) {
    fetchData();
  }
}, [finalParams]);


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


  // ✅ FINAL DATA (priority: props → navigation → api)
const finalData = apiData;


  const reportRef = useRef();
  const [printing, setPrinting] = useState(false);

  // ✅ PRINT
  
 const handlePrint = async () => {

if (!finalData.length) {
    alert("No data to print");
    return;
  }

  console.log("API DATA LENGTH:", apiData.length);
  console.log("API DATA:", apiData);

  setPrinting(true);

  const pdf = new jsPDF("p", "mm", "a4");

  // ================= HEADER =================
  pdf.setFontSize(14);
  pdf.text(
    activeCompany?.CompanyName || "Company Name",
    105,
    10,
    { align: "center" }
  );

  pdf.setFontSize(10);
  pdf.text(
    activeCompany?.Address1 || "",
    105,
    14,
    { align: "center" }
  );

  pdf.setFontSize(12);
  pdf.text(finalTitle, 105, 18, { align: "center" });

  pdf.text(
    `From ${dayjs(finalParams.startDate).format("DD-MM-YYYY")} To ${dayjs(finalParams.endDate).format("DD-MM-YYYY")}`,
    105,
    24,
    { align: "center" }
  );

  // ================= SORT DATA =================




 const sortedData = [...finalData].sort((a, b) => {
  const d1 = new Date(a["Date"].split("/").reverse().join("-"));
  const d2 = new Date(b["Date"].split("/").reverse().join("-"));
  return d1 - d2;
});

  // ================= TABLE =================
  const tableColumn = ["Date", "DC No", "Party / Paper", "Qty", "Unit"];

  const tableRows = sortedData.map((row) => [
    row?.["Date"] || "",
    row?.["DC No"] || "",
    row?.["Party / Paper"] || "",
    row?.["Qty"] || "",
    row?.["Unit"] || ""
  ]);

  autoTable(pdf, {
    head: [tableColumn],
    body: tableRows,
    startY: 30,
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [0, 102, 204] },
    theme: "grid",
    columnStyles: {
      0: { cellWidth: 25 },
      1: { cellWidth: 25 },
      2: { cellWidth: 80 },
      3: { cellWidth: 20, halign: "right" },
      4: { cellWidth: 20 }
    }
  });

  // ================= OPEN PDF =================
  window.open(pdf.output("bloburl"), "_blank");

  setPrinting(false);
};

const displayData = [...finalData].sort((a, b) => {
  const d1 = new Date(a["Date"].split("/").reverse().join("-"));
  const d2 = new Date(b["Date"].split("/").reverse().join("-"));
  return d1 - d2;
});

  return (
    <Box sx={{ bgcolor: '#f0f2f5', minHeight: '100vh', p: 1 }}> 
      
      <Paper sx={{ p: 1.5, mb: 1, maxWidth: '210mm', mx: 'auto', display: 'flex', justifyContent: 'space-between' }}>
        <Button startIcon={<BackIcon />} onClick={onBack} variant="outlined" size="small">
          Back
        </Button>

        <Typography sx={{ fontWeight: 'bold', alignSelf: 'center' }}>
          Preview Mode
        </Typography>

        <Button 
          variant="contained"
          size="small"
          startIcon={printing ? <CircularProgress size={16} color="inherit" /> : <PrintIcon />}
          onClick={handlePrint}
          disabled={!finalData.length}
        >
          {printing ? "Printing..." : "Print PDF"}
        </Button>
      </Paper>

      <Paper
        ref={reportRef}
        sx={{
          width: '210mm',
          minHeight: '297mm',
          mx: 'auto',
          p: '10mm',
          bgcolor: 'white'
        }}
      >
        <Box sx={{ textAlign: 'center', mb: 2 }}>
         <Typography sx={{ fontWeight: 'bold' }}>
  {activeCompany?.CompanyName || "Company Name"}
</Typography>

<Typography>
  {activeCompany?.Address1 || ""}
</Typography>


          <Typography sx={{ textDecoration: 'underline' }}>
            {finalTitle}
          </Typography>

          <Typography>
            From {finalParams.startDate} To {finalParams.endDate}
          </Typography>
        </Box>

        <TableContainer>
          <Table size="small" sx={{ border: '1px solid black' }}>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                <TableCell sx={{ fontWeight: 'bold', border: '1px solid black' }}>Date</TableCell>
                <TableCell sx={{ fontWeight: 'bold', border: '1px solid black' }}>DC No</TableCell>
                <TableCell sx={{ fontWeight: 'bold', border: '1px solid black' }}>Party / Paper</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold', border: '1px solid black' }}>Qty</TableCell>
                <TableCell sx={{ fontWeight: 'bold', border: '1px solid black' }}>Unit</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    <CircularProgress size={20} />
                  </TableCell>
                </TableRow>
              ) : finalData.length > 0 ? (
                displayData.map((row, i) => (
                 <TableRow key={`${row?.["DC No"]}-${row?.["Date"]}-${i}`}>
                    <TableCell>{row?.["Date"]}</TableCell>
                    <TableCell>{row?.["DC No"]}</TableCell>
                    <TableCell>{row?.["Party / Paper"]}</TableCell>
                    <TableCell align="right">{row?.["Qty"]}</TableCell>
                    <TableCell>{row?.["Unit"]}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    No Data Found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>

          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}

export default PartywisePaperwisePaperOutward;