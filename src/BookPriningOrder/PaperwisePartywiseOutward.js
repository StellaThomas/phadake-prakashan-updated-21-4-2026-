



import React, { useRef, useState, useEffect } from 'react';
import { 
  Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Paper, Typography, Box, Button, CircularProgress
} from '@mui/material';
import { Print as PrintIcon, ArrowBack as BackIcon } from '@mui/icons-material';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import axios from "axios";
import { useLocation } from "react-router-dom";



const PaperwisePartywiseOutward = ({ reportData = [], params, onBack, title }) => {

  const reportRef = useRef();
  const [printing, setPrinting] = useState(false);

  // ✅ COMPANY STATE
  const [activeCompany, setActiveCompany] = useState(null);



const location = useLocation();

// ✅ API DATA STATE
const [apiData, setApiData] = useState([]);
const [loading, setLoading] = useState(false);



const finalParams = params || location.state?.params || {
  startDate: "2025-04-01",
  endDate: "2026-03-31"
};

const finalTitle =
  title ||
  location.state?.title ||
  "Partywise Paperwise Outward Summary";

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
          reportType: "Paperwise Partywise Outward Summary",
          CompanyId: ""
        }
      }
    );

    console.log("FULL RESPONSE:", response.data);
    console.log("FINAL TITLE:", finalTitle);
    console.log("API REPORT TYPE:", finalTitle.replace(/-/g, " "));

    const fullData = Array.isArray(response.data.data)
      ? response.data.data
      : [];

    console.log("TOTAL RECORDS:", fullData.length);

   const cleanData = fullData.filter(row => {
  const qty = Number(row["Qty."]);

  return (
    !isNaN(qty) &&
    qty > 0
  );
});

setApiData(cleanData);



  } catch (error) {
    console.error("API Error:", error);
  } finally {
    setLoading(false);
  }
};


  // ✅ LOAD COMPANY FROM LOCAL STORAGE
  useEffect(() => {
    const selected = localStorage.getItem("SelectedCompany");
    if (selected) {
      try {
        setActiveCompany(JSON.parse(selected));
      } catch (e) {
        console.error("Company parse error", e);
      }
    }
  }, []);


  useEffect(() => {
  fetchData();
}, []);


  // ✅ PRINT FUNCTION
  
  const handlePrint = async () => {
    setPrinting(true);
    try {
      const canvas = await html2canvas(reportRef.current, { scale: 2 });
      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF("p", "mm", "a4");

      const width = pdf.internal.pageSize.getWidth();
      const height = (canvas.height * width) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, width, height);

      // ✅ OPEN IN NEW TAB
      window.open(pdf.output("bloburl"), "_blank");

    } catch (error) {
      console.error("Print Error:", error);
    } finally {
      setPrinting(false);
    }
  };




  const sortedData = [...apiData].sort((a, b) => {
  const d1 = new Date(a["Date"].split("/").reverse().join("-"));
  const d2 = new Date(b["Date"].split("/").reverse().join("-"));
  return d1 - d2;
});

  return (
    <Box sx={{ bgcolor: '#f0f2f5', minHeight: '100vh', p: 1 }}>
      
      {/* HEADER */}
      <Paper sx={{ p: 1.5, mb: 1, maxWidth: '210mm', mx: 'auto', display: 'flex', justifyContent: 'space-between' }}>
        
        <Button startIcon={<BackIcon />} onClick={onBack} variant="outlined" size="small">
          Back
        </Button>

        <Typography sx={{ fontWeight: 'bold' }}>
          Preview Mode
        </Typography>

        <Button 
          variant="contained"
          size="small"
          startIcon={printing ? <CircularProgress size={16} color="inherit" /> : <PrintIcon />}
          onClick={handlePrint}
          disabled={printing}
        >
          {printing ? "Printing..." : "Print PDF"}
        </Button>
      </Paper>

      {/* REPORT */}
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

        {/* ✅ DYNAMIC COMPANY */}
        <Box sx={{ textAlign: 'center', mb: 3 }}>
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

        {/* TABLE */}
        <TableContainer sx={{ border: '1px solid black' }}>
          <Table size="small">

            <TableHead>
              <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                <TableCell sx={headerStyle}>Tr.Cd</TableCell>
                <TableCell sx={headerStyle}>DC No</TableCell>
                <TableCell sx={headerStyle}>Date</TableCell>
                <TableCell sx={headerStyle}>Godown</TableCell>
                <TableCell sx={headerStyle}>Bundles</TableCell>
                <TableCell sx={{ ...headerStyle, textAlign: 'right' }}>Qty.</TableCell>
                <TableCell sx={headerStyle}>Unit</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {apiData.length > 0 ? (
               sortedData.map((row, i) => (
                  <TableRow key={`${row["Tr.Cd"]}-${row["DC No"]}-${i}`}>

                    <TableCell sx={cellStyle}>{row["Tr.Cd"]}</TableCell>
                    <TableCell sx={cellStyle}>{row["DC No"]}</TableCell>
                    <TableCell sx={cellStyle}>{row["Date"]}</TableCell>
                    <TableCell sx={cellStyle}>{row["Godown"]}</TableCell>
                    <TableCell sx={cellStyle}>{row["Bundles"]}</TableCell>
                    <TableCell sx={{ ...cellStyle, textAlign: 'right' }}>
                      {row["Qty."]}
                    </TableCell>
                    <TableCell sx={cellStyle}>{row["Unit"]}</TableCell>

                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} align="center">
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
};

// STYLES
const headerStyle = {
  fontWeight: 'bold',
  border: '1px solid black'
};

const cellStyle = {
  borderBottom: '1px solid #ddd',
  padding: '6px'
};

export default PaperwisePartywiseOutward;