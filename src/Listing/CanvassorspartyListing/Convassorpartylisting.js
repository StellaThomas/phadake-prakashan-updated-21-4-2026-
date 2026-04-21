

// // ✅ FULL UPDATED CODE (CITY + COLLEGE SEARCH WORKING)

// import { useState, useEffect, useRef } from "react";
// import {
//   Box,
//   Paper,
//   Typography,
//   Grid,
//   List,
//   ListItemButton,
//   ListItemText,
//   TextField,
//   MenuItem,
//   Checkbox,
//   FormControlLabel,
//   Button,
//   Stack,
//   CircularProgress
// } from "@mui/material";

// import PrintIcon from "@mui/icons-material/Print";
// import CloseIcon from "@mui/icons-material/Close";

// import html2canvas from "html2canvas";
// import jsPDF from "jspdf";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";

// export default function CanvassorPartyListing() {

//   const navigate = useNavigate();
//   const reportRef = useRef();

//   const [canvassors, setCanvassors] = useState([]);
//   const [groupHeads, setGroupHeads] = useState([]);

//   const [selectedCanvassor, setSelectedCanvassor] = useState(null);
//   const [groupHead, setGroupHead] = useState("");
//   const [onlyNameMobile, setOnlyNameMobile] = useState(false);

//   const [loading, setLoading] = useState(false);
//   const [printing, setPrinting] = useState(false);

//   const [partyList, setPartyList] = useState([]);

//   // ✅ CITY SEARCH
//   const [searchCity, setSearchCity] = useState("");
//   const [filteredCities, setFilteredCities] = useState([]);

//   // ✅ COLLEGE SEARCH (NEW)
//   const [searchCollege, setSearchCollege] = useState("");
//   const [filteredColleges, setFilteredColleges] = useState([]);

//   /* ================= LOAD ================= */

//   useEffect(() => {
//     loadCanvassors();
//     loadGroupHeads();
//   }, []);
// const loadCanvassors = async () => {
//   try {
//     setLoading(true);

//     const res = await axios.get(
//       "https://publication.microtechsolutions.net.in/php/get/getCanvassorMaster.php"
//     );

//     const data = Array.isArray(res.data) ? res.data : [];

//     setCanvassors(data);
//     setFilteredCities(data);
//   } catch {
//     setCanvassors([]);
//     setFilteredCities([]);
//   } finally {
//     setLoading(false);
//   }
// };
// const loadGroupHeads = async () => {
//   try {
//     const res = await axios.get(
//       "https://publication.microtechsolutions.net.in/php/AccountGroupget.php"
//     );

//     console.log("Group API:", res.data); // 👈 DEBUG

//     // ✅ FIX HERE
//     const data = res.data?.data || res.data || [];

//     setGroupHeads(Array.isArray(data) ? data : []);
//   } catch (err) {
//     console.log(err);
//     setGroupHeads([]);
//   }
// };

//   /* ================= CITY FILTER ================= */

//   useEffect(() => {
//     if (!searchCity) {
//       setFilteredCities(canvassors);
//     } else {
//       const filtered = canvassors.filter((c) =>
//         c.CityName?.toLowerCase().includes(searchCity.toLowerCase())
//       );
//       setFilteredCities(filtered);
//     }
//   }, [searchCity, canvassors]);

//   /* ================= COLLEGE FILTER ================= */

//   useEffect(() => {
//     if (!searchCollege) {
//       setFilteredColleges(partyList);
//     } else {
//       const filtered = partyList.filter((item) =>
//         item.Particulars?.toLowerCase().includes(searchCollege.toLowerCase())
//       );
//       setFilteredColleges(filtered);
//     }
//   }, [searchCollege, partyList]);

//   useEffect(() => {
//   setSearchCollege("");
//   setFilteredColleges([]);
// }, [selectedCanvassor]);

//   /* ================= PRINT ================= */

// const handlePrint = async () => {
//   try {
//     setPrinting(true);

//     const canvassorId = selectedCanvassor?.Id || "";
//     const groupId = groupHead;

//     // ✅ DEBUG LOGS (ADDED HERE)
//     console.log("CanvassorId:", canvassorId);
//     console.log("GroupId:", groupId);

//     if (!canvassorId || !groupId) {
//       alert("Please select Canvassor and Group");
//       setPrinting(false);
//       return;
//     }

//     const res = await axios.get(
//   "https://publication.microtechsolutions.net.in/php/get/getCanvassingPartyList.php"
// );

//     // ✅ DEBUG API RESPONSE (VERY IMPORTANT)
//    console.log("FULL API:", JSON.stringify(res.data, null, 2));

//    let data = res.data?.data || [];

// // ✅ FILTER IN FRONTEND
// data = data.filter((item) => {
//   const selectedGroup =
//     groupHeads.find((g) => g.Id == groupHead)?.GroupName;

//   const groupMatch =
//     !item.GroupName || item.GroupName === selectedGroup;

//   const canvassorMatch =
//     item.CanvassorName === selectedCanvassor?.CanvassorName ||
//     item.CanvassorName === "N/A";

//   return groupMatch && canvassorMatch;
// });

//     if (data.length === 0) {
//     alert("No data available for this selection");
//       setPartyList([]);
//       setFilteredColleges([]);
//       setPrinting(false);
//       return;
//     }

//     // ✅ SET DATA
//     setPartyList(data);
//     setFilteredColleges(data);

//     // ✅ PRINT
//     setTimeout(async () => {
//       const element = reportRef.current;
//       if (!element) return;

//       const canvas = await html2canvas(element, { scale: 2 });
//       const imgData = canvas.toDataURL("image/png");

//       const pdf = new jsPDF("p", "mm", "a4");
//       pdf.addImage(imgData, "PNG", 0, 0, 210, 297);

//       window.open(pdf.output("bloburl"), "_blank");

//       setPrinting(false);
//     }, 500);

//   } catch (err) {
//     console.log("ERROR:", err); // ✅ debug error
//     setPrinting(false);
//   }
// };

//   /* ================= UI ================= */

//   return (
//     <Box sx={{ p: 1, background: "#f3f4f6", minHeight: "90vh" }}>

//       <Typography variant="h6" textAlign='center' fontWeight={700} mb={2}>
//         Canvassor Party Listing
//       </Typography>

//       <Paper elevation={4} sx={{ p: 1, borderRadius: 2 }}>

//         <Grid container spacing={3}>

//           {/* LEFT */}
//           <Grid item xs={12} md={4}>
//             <Typography fontWeight={700} mb={1}>
//               Canvassor Name
//             </Typography>

//            <TextField
//   size="small"
//   fullWidth
//   placeholder="Search Name..."
//   value={searchCity}
//   onChange={(e) => setSearchCity(e.target.value)}
//   inputProps={{ autoComplete: "off" }}
//   sx={{ mb: 1 }}
// />

//             <Box sx={listBoxStyle}>
//               {loading ? <CircularProgress /> : (
//                 <List dense>
//                   {filteredCities.map((c) => (
//                     <ListItemButton
//   key={c.Id}
//   selected={selectedCanvassor?.Id === c.Id}
//   onClick={() => setSelectedCanvassor(c)}
//   sx={{
//     backgroundColor:
//       selectedCanvassor?.Id === c.Id ? "#1976d2" : "transparent",
//     color:
//       selectedCanvassor?.Id === c.Id ? "#fff" : "inherit",
//     "&:hover": {
//       backgroundColor:
//         selectedCanvassor?.Id === c.Id ? "#1565c0" : "#f5f5f5"
//     }
//   }}
// ><ListItemText
//   primary={c.CanvassorName}
//   secondary={c.CityName}
//   primaryTypographyProps={{
//     fontWeight:
//       selectedCanvassor?.Id === c.Id ? "bold" : "normal"
//   }}
// />
//                     </ListItemButton>
//                   ))}
//                 </List>
//               )}
//             </Box>
//           </Grid>

//           {/* RIGHT */}
//           <Grid item xs={12} md={8}>

//             {/* 🔥 COLLEGE SEARCH (FIXED) */}
          

//             {/* GROUP */}
//             <Paper sx={{ p: 1, mt: 1 }}>
//               <Typography fontWeight={700} mb={1}>
//                 Group Head
//               </Typography>

//               <TextField
//                 select
//                 size="small"
//                 fullWidth
//                 value={groupHead}
//                 onChange={(e) => setGroupHead(e.target.value)}
//               >
//                 <MenuItem value="">Select</MenuItem>
//                 {groupHeads.map((g) => (
//                   <MenuItem key={g.Id} value={g.Id}>
//                     {g.GroupName || g.AccountGroupName || g.Name}
//                   </MenuItem>
//                 ))}
//               </TextField>
//             </Paper>

//           </Grid>
//         </Grid>

//         <Stack direction="row" spacing={4} justifyContent="center" mt={2}>
//           <Button variant="contained" onClick={handlePrint}>
//             PRINT
//           </Button>

//           <Button color="error" onClick={() => navigate(-1)}>
//             CLOSE
//           </Button>
//         </Stack>

//       </Paper>
//     </Box>
//   );
// }

// /* STYLES SAME */
// const listBoxStyle = {
//   border: "1px solid #999",
//   padding: 5,
//   height: 300,
//   overflowY: "auto",
//   background: "#fff"
// };







































import { useState, useEffect, useRef } from "react";
import {
  Box,
  Paper,
  Typography,
  Grid,
  List,
  ListItemButton,
  ListItemText,
  TextField,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Button,
  Stack,
  CircularProgress
} from "@mui/material";

import PrintIcon from "@mui/icons-material/Print";
import CloseIcon from "@mui/icons-material/Close";


import jsPDF from "jspdf";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import autoTable from "jspdf-autotable";


export default function CanvassorPartyListing() {

  const navigate = useNavigate();
 

  const [canvassors, setCanvassors] = useState([]);
  const [groupHeads, setGroupHeads] = useState([]);

  const [selectedCanvassor, setSelectedCanvassor] = useState(null);
  const [groupHead, setGroupHead] = useState("");
  const [onlyNameMobile, setOnlyNameMobile] = useState(false);

  const [loading, setLoading] = useState(false);
  const [printing, setPrinting] = useState(false);
 

  const [partyList, setPartyList] = useState([]);

  // ✅ CITY SEARCH
  const [searchCity, setSearchCity] = useState("");
  const [filteredCities, setFilteredCities] = useState([]);

  // ✅ COLLEGE SEARCH (NEW)
  const [searchCollege, setSearchCollege] = useState("");
  const [filteredColleges, setFilteredColleges] = useState([]);
  const [activeCompany, setActiveCompany] = useState(null);
  const [selectedCollege, setSelectedCollege] = useState(null);


  /* ================= LOAD ================= */

  useEffect(() => {
    loadCanvassors();
    loadGroupHeads();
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

const loadPartyList = async (canvassorId) => {
  try {
    setLoading(true);

    // 🛑 COMPANY CHECK (optional but recommended)
    if (!activeCompany?.Id) {
      toast.error("🏢 Please select company first");
      setLoading(false);
      return;
    }

    const res = await axios.get(
      "https://publication.microtechsolutions.net.in/php/get/getCanvassingPartyList.php",
      {
        params: {
          CanvassorId: canvassorId,
          GroupId: 0,
          CompanyId: activeCompany?.Id   // ✅ ADDED
        }
      }
    );

    console.log("Party API:", res.data);

    const data = Array.isArray(res.data?.data)
      ? res.data.data
      : [];

    setPartyList(data);
    setFilteredColleges(data);

  } catch (err) {
    console.error(err);
    setPartyList([]);
    setFilteredColleges([]);
  } finally {
    setLoading(false);
  }
};
  

const loadCanvassors = async () => {
  try {
    setLoading(true);

    const res = await axios.get(
      "https://publication.microtechsolutions.net.in/php/get/getCanvassorMaster.php"
    );

    const data = Array.isArray(res.data) ? res.data : [];

    setCanvassors(data);
    setFilteredCities(data);
  } catch {
    setCanvassors([]);
    setFilteredCities([]);
  } finally {
    setLoading(false);
  }
};


const [city, setCity] = useState({
  id: "",
  name: ""
});




const loadGroupHeads = async () => {
  try {
    const res = await axios.get(
      "https://publication.microtechsolutions.net.in/php/AccountGroupget.php"
    );

    console.log("Group API:", res.data); // 👈 DEBUG

    // ✅ FIX HERE
    const data = res.data?.data || res.data || [];

    setGroupHeads(Array.isArray(data) ? data : []);
  } catch (err) {
    console.log(err);
    setGroupHeads([]);
  }
};

  /* ================= CITY FILTER ================= */

  useEffect(() => {
    if (!searchCity) {
      setFilteredCities(canvassors);
    } else {
      const filtered = canvassors.filter((c) =>
        c.CityName?.toLowerCase().includes(searchCity.toLowerCase())
      );
      setFilteredCities(filtered);
    }
  }, [searchCity, canvassors]);

  /* ================= COLLEGE FILTER ================= */

  useEffect(() => {
    if (!searchCollege) {
      setFilteredColleges(partyList);
    } else {
      const filtered = partyList.filter((item) =>
        item.Particulars?.toLowerCase().includes(searchCollege.toLowerCase())
      );
      setFilteredColleges(filtered);
    }
  }, [searchCollege, partyList]);

  useEffect(() => {
  setSearchCollege("");
  setFilteredColleges([]);
}, [selectedCanvassor]);

  /* ================= PRINT ================= */
const handlePrint = async () => {
  try {
    // 🛑 COMPANY CHECK
    if (!activeCompany?.Id) {
      toast.error("🏢 Please select company first");
      return;
    }

    // 🛑 CANVASSOR CHECK
    if (!city?.id) {
      toast("Please select a canvassor first", { icon: "⚠️" });
      return;
    }

    setPrinting(true);

    const res = await axios.get(
      "https://publication.microtechsolutions.net.in/php/get/getCanvassingPartyList.php",
      {
        params: {
          CanvassorId: Number(city.id),
          GroupId: 0,
          CompanyId: activeCompany?.Id   // ✅ IMPORTANT FIX
        }
      }
    );

    console.log("PRINT API:", res.data); // 🔍 DEBUG

    const data = Array.isArray(res.data?.data)
      ? res.data.data
      : [];

    // 🛑 NO DATA CHECK
    if (!data.length) {
      toast("No data found 😕", { icon: "⚠️" });
      setPrinting(false);
      return;
    }

    const pdf = new jsPDF("p", "mm", "a4");

    // ================= HEADER =================
    pdf.setFontSize(16);
    pdf.text(
      activeCompany?.CompanyName || "PHADKE PRAKASHAN",
      105,
      15,
      { align: "center" }
    );

    pdf.setFontSize(10);
    pdf.text(
      activeCompany?.Address1 || "Kolhapur",
      105,
      22,
      { align: "center" }
    );

    pdf.setFontSize(12);
    pdf.text("CANVASSOR PARTY LIST", 105, 30, { align: "center" });

    // ================= TABLE =================
    let tableHead = [];
    let tableData = [];

    if (onlyNameMobile) {
      tableHead = [["Canvassor Name"]];
      tableData = data.map((item) => [
        item.CanvassorName || ""
      ]);
    } else {
      tableHead = [["Area", "Particulars", "Canvassor"]];
      tableData = data.map((item) => [
        item.Area || "",
        item.Particulars || "",
        item.CanvassorName || ""
      ]);
    }

    autoTable(pdf, {
      startY: 40, // ✅ better spacing
      head: tableHead,
      body: tableData,

      styles: {
        fontSize: 9,
        cellPadding: 2
      },

      headStyles: {
        fillColor: [25, 118, 210],
        textColor: 255
      },

      theme: "grid"
    });

    // ================= OPEN PDF =================
    window.open(pdf.output("bloburl"), "_blank");

    toast.success("PDF generated 🎉");

  } catch (err) {
    console.error("PRINT ERROR:", err);
    toast.error("Error ❌");
  } finally {
    setPrinting(false);
  }
};



  /* ================= UI ================= */

 return (
  <Box sx={{ p: 0.5, background: "#f3f4f6", minHeight: "90vh" }}>

    <Toaster position="top-right" reverseOrder={false} />

    <Typography variant="h6" textAlign="center" fontWeight={700} mb={2}>
      Canvassor Party Listing
    </Typography>


  <Paper
>

 

      <Grid container spacing={1}>

        {/* ✅ ONLY LEFT (FULL WIDTH NOW) */}
        <Grid item xs={12}>

          <Typography fontWeight={700} mb={1}>
            Canvassor Name
          </Typography>

          <TextField
            size="small"
            fullWidth
            placeholder="Search Name..."
            value={searchCity}
            onChange={(e) => setSearchCity(e.target.value)}
            sx={{ mb: 1 }}
          />

          <Box sx={listBoxStyle}>
            {loading ? <CircularProgress /> : (
              <List dense>
                {filteredCities.map((c) => (

                  <ListItemButton
                    key={c.Id}
                    selected={selectedCanvassor?.Id === c.Id}
                    
                   onClick={() => {
  // prevent re-click
  if (selectedCanvassor?.Id === c.Id) return;

  // ✅ set selected canvassor
  setSelectedCanvassor(c);

  // ✅ set city (used in print)
  setCity({
    id: c.Id,
    name: c.CityName || ""
  });

  // 🔥 IMPORTANT: load party list
  loadPartyList(c.Id);
}}
                    sx={{
                      py: 0.4,
                      px: 1,
                      mb: 0.5,
                      borderRadius: 1,

                      backgroundColor:
                        selectedCanvassor?.Id === c.Id ? "#1976d2" : "#fff",

                      color:
                        selectedCanvassor?.Id === c.Id ? "#fff" : "#333",

                      border:
                        selectedCanvassor?.Id === c.Id
                          ? "1px solid #1565c0"
                          : "1px solid #ddd",

                      "&:hover": {
                        backgroundColor:
                          selectedCanvassor?.Id === c.Id ? "#1565c0" : "#f1f5f9"
                      }
                    }}
                  >
                    <ListItemText
                      primary={c.CanvassorName || "N/A"}
                      secondary={c.CityName || ""}
                      primaryTypographyProps={{ fontSize: 13 }}
                      secondaryTypographyProps={{ fontSize: 11 }}
                    />
                  </ListItemButton>

                ))}
              </List>
            )}
          </Box>

          {/* ✅ CHECKBOX ADDED */}
          <FormControlLabel
            control={
              <Checkbox
                checked={onlyNameMobile}
                onChange={(e) => setOnlyNameMobile(e.target.checked)}
              />
            }
            label="Print Only Name & Mobile No ?"
            sx={{ mt: 1 }}
          />

        </Grid>
      </Grid>

      {/* BUTTONS SAME */}
      <Stack direction="row" spacing={2} justifyContent="center" mt={2}>
        <Button variant="contained" startIcon={<PrintIcon />} onClick={handlePrint}>
          PRINT
        </Button>

        <Button color="error" startIcon={<CloseIcon />} onClick={() => navigate(-1)}>
          CLOSE
        </Button>
      </Stack>

    </Paper>

  </Box>
);
}

/* STYLES SAME */
const listBoxStyle = {
  border: "1px solid #999",
  padding: 2,
  height: 180,
  overflowY: "auto",
  background: "#fff"
};

const thStyle = {
  borderBottom: "1px solid black",
  padding: "6px",
  textAlign: "left",
  fontSize: "12px"
};

const tdStyle = {
  borderBottom: "1px solid #ccc",
  padding: "6px",
  fontSize: "11px"
};



















