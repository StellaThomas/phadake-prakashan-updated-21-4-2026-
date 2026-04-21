
import { useState, useEffect, useRef } from "react";

import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Stack,
  List,
  ListItemButton,
  ListItemText,
  CircularProgress,
  Snackbar,     // ✅ ADD
  Alert         // ✅ ADD
  
} from "@mui/material";

import { Grid } from "@mui/material";

import PrintIcon from "@mui/icons-material/Print";
import CloseIcon from "@mui/icons-material/Close";

import html2canvas from "html2canvas";
import jsPDF from "jspdf";

import axios from "axios";
import CanvassingCollegeListPrint from "./CanvassingCollegelistPrint";

export default function CanvassingCollegeList() {

  const reportRef = useRef();

  const [city, setCity] = useState({ id: 0, name: "" });
  const [college, setCollege] = useState({ id: 0, name: "" });

  const [cities, setCities] = useState([]);
  const [colleges, setColleges] = useState([]);

  const [loadingCities, setLoadingCities] = useState(false);
  const [loadingColleges, setLoadingColleges] = useState(false);

  const [printing, setPrinting] = useState(false);
  const [printData, setPrintData] = useState([]);
  const [activeCompany, setActiveCompany] = useState(null);
  



  /* ================= LOAD CITY ================= */

  useEffect(() => {
    loadCities();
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

  const loadCities = async () => {
    try {
      setLoadingCities(true);

      const res = await axios.get(
        "https://publication.microtechsolutions.net.in/php/Cityget.php"
      );

      const list =
        res.data?.data || res.data?.result || res.data || [];

      setCities(list);

    } catch (err) {
      console.error(err);
      setCities([]);
    } finally {
      setLoadingCities(false);
    }
  };

  const [toast, setToast] = useState({
  open: false,
  message: "",
  severity: "info"
});


const showToast = (message, severity = "info") => {
  setToast({
    open: true,
    message,
    severity
  });
};

  /* ================= LOAD COLLEGE ================= */

  useEffect(() => {
    loadColleges();
  }, []);

  const loadColleges = async () => {
    try {
      setLoadingColleges(true);

      const res = await axios.get(
        "https://publication.microtechsolutions.net.in/php/Collegeget.php"
      );

      const list =
        res.data?.data || res.data?.result || res.data || [];

      setColleges(list);

    } catch (err) {
      console.error(err);
      setColleges([]);
    } finally {
      setLoadingColleges(false);
    }
  };

  /* ================= PRINT ================= */
  const handlePrint = async () => {

  try {

    // 🛑 COMPANY CHECK
    if (!activeCompany?.Id) {
     showToast("🏢 Please select company first", "warning");
      return;
    }

    // 🛑 CITY CHECK
    if (!city?.id) {
     showToast("📍 Please select a city first", "warning");
      return;
    }

    setPrinting(true);

    const res = await axios.get(
      "https://publication.microtechsolutions.net.in/php/get/getCanvassingCollegeList.php",
      {
        params: {
          CityId: Number(city.id) || 0,
          CollegeId: Number(college.id) || 0,
          PrintOnly: 0,

          CompanyId: activeCompany?.Id
        }
      }
    );



   console.log("FINAL PARAMS:", {
  CityId: Number(city.id),
  CollegeId: Number(college.id),
  PrintOnly: 0
});


    const data = Array.isArray(res.data?.data)
      ? res.data.data
      : [];

    if (!data.length) {
    showToast(`No data found for ${city.name}`, "info");
      setPrinting(false);
      return;
    }

    // ✅ STEP 1: set data
    setPrintData(data);

    // ✅ STEP 2: wait for DOM update
    setTimeout(async () => {

      try {

        const element = reportRef.current;

        const canvas = await html2canvas(element, {
         scale: 1.5,
          useCORS: true
        });

        const imgData = canvas.toDataURL("image/png");

        const pdf = new jsPDF("p", "mm", "a4");

const imgWidth = 210;
const pageHeight = 297;
const imgHeight = (canvas.height * imgWidth) / canvas.width;

let heightLeft = imgHeight;
let position = 0;

pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
heightLeft -= pageHeight;

while (heightLeft > 0) {
  position = heightLeft - imgHeight;
  pdf.addPage();
  pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
  heightLeft -= pageHeight;
}

        window.open(pdf.output("bloburl"), "_blank");

      } catch (err) {

        console.error("PDF ERROR:", err);

      } finally {

        setPrinting(false);

      }

    }, 800);

  } catch (error) {

    console.error(error);

   showToast("❌ Error while printing", "error");

    setPrinting(false);

  }

};


   return (
  <Box sx={rootStyle}>
    <Paper sx={cardStyle}>
      <Typography variant="h6" textAlign="center" fontWeight="bold" mb={2}>
        Canvassing College List
      </Typography>

      <Grid container spacing={2}>

        {/* CITY */}
        <Grid size={6}>
          <TextField
            label="City / District"
            size="small"
            fullWidth
            value={city.name || ""}
          />

          <Box sx={listStyle}>
            {loadingCities ? (
              <CircularProgress />
            ) : (
              <List dense>
                {cities.map((c) => (
                  <ListItemButton
                    key={c.CityId || c.Id}
                    onClick={() =>
                      setCity({
                        id: Number(c.CityId || c.Id || 0),
                        name: c.CityName || c.City || ""
                      })
                    }
                  >
                   <ListItemText
  primary={c.CityName || c.City}
  primaryTypographyProps={{ fontSize: 13 }}
/>
                  </ListItemButton>
                ))}
              </List>
            )}
          </Box>
        </Grid>

        {/* COLLEGE */}
        <Grid size={6}>
          <TextField
            label="College / School"
            size="small"
            fullWidth
            value={college.name || ""}
          />

          <Box sx={listStyle}>
            {loadingColleges ? (
              <CircularProgress />
            ) : (
              <List dense>
                {colleges.map((c) => (
                  <ListItemButton
                    key={c.CollegeId || c.Id}
                    onClick={() =>
                      setCollege({
                        id: Number(c.CollegeId || c.Id || 0),
                        name: c.CollegeName || c.Name || ""
                      })
                    }
                  >
                    <ListItemText
  primary={c.CollegeName || c.Name}
  primaryTypographyProps={{
    fontSize: 13,
    lineHeight: 1.3
  }}
/>
                  </ListItemButton>
                ))}
              </List>
            )}
          </Box>
        </Grid>

      </Grid>

      <Stack direction="row" spacing={2} justifyContent="center" mt={3}>
        <Button
          variant="contained"
          startIcon={<PrintIcon />}
          onClick={handlePrint}
          disabled={printing}
        >
          Print
        </Button>

        <Button
          variant="contained"
          color="error"
          startIcon={<CloseIcon />}
        >
          Close
        </Button>
      </Stack>
    </Paper>

    {/* PRINT AREA */}
    <Box sx={{ position: "absolute", top: "-10000px", left: "-10000px" }}>
      <div ref={reportRef} style={{
  width: "210mm",
  minHeight: "297mm",
  background: "#fff"
}}>
        <CanvassingCollegeListPrint
          state={{
            city: city.name,
            college: college.name,
            companyName: activeCompany?.CompanyName || ""
          }}
          data={printData}
        />
      </div>
    </Box>

    {/* ✅ ✅ THIS IS THE IMPORTANT PART (TOAST) */}
    <Snackbar
      open={toast.open}
      autoHideDuration={3000}
      onClose={() => setToast({ ...toast, open: false })}
      anchorOrigin={{ vertical: "top", horizontal: "right" }}
    >
      <Alert
        onClose={() => setToast({ ...toast, open: false })}
        severity={toast.severity}
        variant="filled"
        sx={{ width: "100%" }}
      >
        {toast.message}
      </Alert>
    </Snackbar>

  </Box>
);
}

/* STYLES */

const rootStyle = {
  minHeight: "100vh",
  background: "#eef2f6",
  display: "flex",
  justifyContent: "center",
  alignItems: "center"
};

const cardStyle = {
 width: 550,
  padding:2 ,
  borderRadius: 3
};


const listStyle = {
  border: "1px solid #999",
  height: 140,
  overflow: "auto",
  marginTop: 1,
  padding: "2px"   // ✅ add this
};