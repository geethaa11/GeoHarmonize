// Illustrative demonstration dataset for GeoHarmonize (SIH26013).
// All parcel geometries, attributes, and conflict records are synthetic examples
// used for UI demonstration and do not represent official government records.

export const DEMO_DISCLAIMER =
  "Demonstration Mode · Illustrative synthetic dataset (not official government records or a live backend).";

export const PARCEL_STATUS_META = {
  harmonized: {
    label: "Harmonized",
    shortLabel: "Harmonized",
    color: "#2E6F6F",
    fillColor: "#2E6F6F",
    fillOpacity: 0.32,
    weight: 2,
    dashArray: undefined,
    description: "Reconciled across sources within tolerance."
  },
  pending: {
    label: "Pending Verification",
    shortLabel: "Pending",
    color: "#B08D3E",
    fillColor: "#D4B46A",
    fillOpacity: 0.34,
    weight: 2,
    dashArray: undefined,
    description: "Standardized and awaiting officer verification."
  },
  conflict: {
    label: "Conflict Detected",
    shortLabel: "Conflict",
    color: "#B54834",
    fillColor: "#B54834",
    fillOpacity: 0.38,
    weight: 2.5,
    dashArray: undefined,
    description: "Discrepancy found across contributing records."
  },
  unverified: {
    label: "Unverified",
    shortLabel: "Unverified",
    color: "#475569",
    fillColor: "#64748B",
    fillOpacity: 0.22,
    weight: 2,
    dashArray: "5 4",
    description: "Single-source or raw geometry; confidence not established."
  }
};

export const CONFLICT_CATEGORY_META = {
  area_mismatch: {
    label: "Area Mismatch",
    shortLabel: "Area Mismatch",
    color: "#B54834"
  },
  geometry_overlap: {
    label: "Geometry Overlap",
    shortLabel: "Geometry Overlap",
    color: "#B45309"
  },
  attribute_mismatch: {
    label: "Attribute Mismatch",
    shortLabel: "Attribute Mismatch",
    color: "#2E6F6F"
  },
  duplicate_id: {
    label: "Duplicate Identifier",
    shortLabel: "Duplicate ID",
    color: "#26385A"
  }
};

export const REVIEW_STATUS_META = {
  open: { label: "Open" },
  under_review: { label: "Under Review" },
  flagged_for_survey: { label: "Flagged for Survey" },
  resolved_demo: { label: "Reviewed (Demo)" }
};

export const SEVERITY_META = {
  critical: { label: "Critical" },
  high: { label: "High" },
  medium: { label: "Medium" },
  low: { label: "Low" }
};

export const dataSources = [
  {
    id: "src-01",
    name: "State Revenue Dept. — Bhu-Naksha",
    shortName: "Bhu-Naksha",
    type: "Cadastral Map (Polygon Vector)",
    format: "SHP",
    status: "harmonized",
    records: 18420,
    lastSync: "2026-08-24T09:12:00Z",
    coordSystem: "EPSG:32644 (UTM 44N)",
    targetCrs: "EPSG:4326 (WGS 84)",
    notes: "Primary cadastral parcel polygons reprojected from UTM Zone 44N via ETL pipeline.",
    schemaFields: ["parcel_no", "survey_no", "landuse", "village_cd", "area_sqm"]
  },
  {
    id: "src-02",
    name: "Survey of India Topo & Control Sheets",
    shortName: "SoI Topo",
    type: "Georeferenced Topographic Layer",
    format: "GeoTIFF",
    status: "harmonized",
    records: 6210,
    lastSync: "2026-08-23T14:40:00Z",
    coordSystem: "EPSG:4326 (WGS 84)",
    targetCrs: "EPSG:4326 (WGS 84)",
    notes: "Reference control grid used to detect boundary shifts and datum offsets.",
    schemaFields: ["sheet_id", "grid_ref", "elevation_m", "feature_cls"]
  },
  {
    id: "src-03",
    name: "Municipal Property Tax Register",
    shortName: "Property Tax",
    type: "Tabular Assessment & Address Data",
    format: "CSV",
    status: "conflict",
    records: 41120,
    lastSync: "2026-08-25T07:05:00Z",
    coordSystem: "No native CRS (ward/address keyed)",
    targetCrs: "EPSG:4326 (via centroid join)",
    notes: "Contains owner assessment values and land-use tags; 4 records show owner or area variance.",
    schemaFields: ["assessment_no", "plot_id", "owner_name", "ward_no", "built_area"]
  },
  {
    id: "src-04",
    name: "Ward 12 Aerial / Drone Resurvey",
    shortName: "Drone Survey",
    type: "High-Res Parcel Vector Extract",
    format: "GeoJSON",
    status: "pending",
    records: 3040,
    lastSync: "2026-08-25T11:20:00Z",
    coordSystem: "EPSG:32644 (UTM 44N)",
    targetCrs: "EPSG:4326 (WGS 84)",
    notes: "Recent resurvey batch queued for officer verification against legacy cadastral sheets.",
    schemaFields: ["parcel_id", "boundary_wkt", "calc_area", "capture_date"]
  },
  {
    id: "src-05",
    name: "Registration Dept. Sale Deeds",
    shortName: "Sale Deeds",
    type: "Tabular Conveyance Records",
    format: "XML",
    status: "conflict",
    records: 27890,
    lastSync: "2026-08-22T18:00:00Z",
    coordSystem: "No native CRS (survey/parcel ID linked)",
    targetCrs: "Linked via parcel_id",
    notes: "Historical deed area and transferee records; flagged where deed area diverges from survey geometry.",
    schemaFields: ["deed_no", "survey_no", "executant", "claimant", "extent_sqm"]
  }
];

// Helper to build a clean rectangular/slightly skewed parcel polygon around (lat, lng)
function plotRect(lat, lng, dLat = 0.00055, dLng = 0.00075, skew = 0.00006) {
  return [
    [Number((lat - dLat).toFixed(6)), Number((lng - dLng).toFixed(6))],
    [Number((lat + dLat).toFixed(6)), Number((lng - dLng + skew).toFixed(6))],
    [Number((lat + dLat - skew * 0.5).toFixed(6)), Number((lng + dLng).toFixed(6))],
    [Number((lat - dLat).toFixed(6)), Number((lng + dLng - skew).toFixed(6))]
  ];
}

export const landRecords = [
  {
    id: "PCL-100234",
    village: "Anna Nagar West",
    surveyNo: "112/4A",
    landType: "Residential",
    owner: "R. Kannan",
    areaSqm: 1240,
    status: "harmonized",
    confidence: 96,
    lat: 13.0882,
    lng: 80.2098,
    polygon: plotRect(13.0882, 80.2098, 0.00055, 0.00075),
    sources: ["Bhu-Naksha", "Property Tax"],
    lastUpdated: "2026-08-24T09:15:00Z",
    crsOriginal: "EPSG:32644",
    attributes: { ward: "Ward 101", zone: "R-2", taxStatus: "Current", deedRef: "SD-2019-4412" }
  },
  {
    id: "PCL-100235",
    village: "Anna Nagar West",
    surveyNo: "112/4B",
    landType: "Residential",
    owner: "S. Meenakshi",
    areaSqm: 980,
    status: "harmonized",
    confidence: 92,
    lat: 13.0882,
    lng: 80.2116,
    polygon: plotRect(13.0882, 80.2116, 0.0005, 0.00065),
    sources: ["Bhu-Naksha", "Sale Deeds"],
    lastUpdated: "2026-08-24T09:16:00Z",
    crsOriginal: "EPSG:32644",
    attributes: { ward: "Ward 101", zone: "R-2", taxStatus: "Current", deedRef: "SD-2021-1088" }
  },
  {
    id: "PCL-100236",
    village: "Anna Nagar West",
    surveyNo: "112/5A",
    landType: "Commercial",
    owner: "V. Aravind Enterprises",
    areaSqm: 1680,
    status: "harmonized",
    confidence: 94,
    lat: 13.0869,
    lng: 80.2104,
    polygon: plotRect(13.0869, 80.2104, 0.00058, 0.00088),
    sources: ["Bhu-Naksha", "Property Tax", "SoI Topo"],
    lastUpdated: "2026-08-24T10:02:00Z",
    crsOriginal: "EPSG:32644",
    attributes: { ward: "Ward 101", zone: "C-1", taxStatus: "Current", floors: 3 }
  },
  {
    id: "PCL-100237",
    village: "Anna Nagar West",
    surveyNo: "112/6",
    landType: "Public",
    owner: "Greater Chennai Corp.",
    areaSqm: 2450,
    status: "harmonized",
    confidence: 99,
    lat: 13.0895,
    lng: 80.2109,
    polygon: plotRect(13.0895, 80.2109, 0.00062, 0.00105),
    sources: ["Bhu-Naksha", "SoI Topo"],
    lastUpdated: "2026-08-23T15:10:00Z",
    crsOriginal: "EPSG:4326",
    attributes: { ward: "Ward 101", use: "Municipal Park", protected: true }
  },
  {
    id: "PCL-100311",
    village: "Kolathur",
    surveyNo: "44/2",
    landType: "Commercial",
    owner: "M. Suresh Babu",
    areaSqm: 2100,
    status: "conflict",
    confidence: 54,
    lat: 13.1185,
    lng: 80.2175,
    polygon: plotRect(13.1185, 80.2175, 0.00068, 0.00095),
    sources: ["Bhu-Naksha", "Drone Survey", "SoI Topo"],
    lastUpdated: "2026-08-25T11:25:00Z",
    crsOriginal: "EPSG:32644",
    conflictReason: "Boundary shifted 4.2 m east against SoI control grid; overlaps PCL-100313.",
    attributes: { ward: "Ward 65", zone: "C-2", encroachmentFlag: "Review" }
  },
  {
    id: "PCL-100313",
    village: "Kolathur",
    surveyNo: "44/2B",
    landType: "Residential",
    owner: "L. Revathi",
    areaSqm: 1150,
    status: "conflict",
    confidence: 61,
    lat: 13.1188,
    lng: 80.2190,
    // Deliberate slight overlap with PCL-100311 on west edge to visualize geometry overlap
    polygon: plotRect(13.1188, 80.2188, 0.00054, 0.00072),
    sources: ["Bhu-Naksha", "Property Tax"],
    lastUpdated: "2026-08-25T11:26:00Z",
    crsOriginal: "EPSG:32644",
    conflictReason: "18.4 sqm polygon overlap detected with neighboring plot PCL-100311.",
    attributes: { ward: "Ward 65", zone: "R-1", taxStatus: "Current" }
  },
  {
    id: "PCL-100312",
    village: "Kolathur",
    surveyNo: "44/3",
    landType: "Residential",
    owner: "P. Iyer",
    areaSqm: 1560,
    status: "pending",
    confidence: 78,
    lat: 13.1202,
    lng: 80.2182,
    polygon: plotRect(13.1202, 80.2182, 0.00056, 0.0008),
    sources: ["Drone Survey", "Bhu-Naksha"],
    lastUpdated: "2026-08-25T11:22:00Z",
    crsOriginal: "EPSG:32644",
    attributes: { ward: "Ward 65", zone: "R-1", resurveyBatch: "W12-B04" }
  },
  {
    id: "PCL-100314",
    village: "Kolathur",
    surveyNo: "44/4",
    landType: "Residential",
    owner: "T. Vijayakumar",
    areaSqm: 890,
    status: "harmonized",
    confidence: 95,
    lat: 13.1171,
    lng: 80.2181,
    polygon: plotRect(13.1171, 80.2181, 0.00048, 0.00062),
    sources: ["Bhu-Naksha", "Property Tax", "Sale Deeds"],
    lastUpdated: "2026-08-24T13:45:00Z",
    crsOriginal: "EPSG:32644",
    attributes: { ward: "Ward 65", zone: "R-1", taxStatus: "Current" }
  },
  {
    id: "PCL-100450",
    village: "Villivakkam",
    surveyNo: "78/1C",
    landType: "Residential",
    owner: "K. Devaraj / R. Selvam (Disputed)",
    areaSqm: 860,
    status: "conflict",
    confidence: 58,
    lat: 13.1062,
    lng: 80.1995,
    polygon: plotRect(13.1062, 80.1995, 0.00048, 0.00062),
    sources: ["Bhu-Naksha", "Property Tax", "Sale Deeds"],
    lastUpdated: "2026-08-25T07:10:00Z",
    crsOriginal: "EPSG:32644",
    conflictReason: "Owner name and land-use class mismatch between tax register and sale deed.",
    attributes: { ward: "Ward 94", zone: "R-2", deedRef: "SD-2016-8821" }
  },
  {
    id: "PCL-100451",
    village: "Villivakkam",
    surveyNo: "78/1D",
    landType: "Residential",
    owner: "N. Bhavani",
    areaSqm: 1120,
    status: "harmonized",
    confidence: 98,
    lat: 13.1062,
    lng: 80.2011,
    polygon: plotRect(13.1062, 80.2011, 0.0005, 0.00068),
    sources: ["Bhu-Naksha", "SoI Topo", "Sale Deeds"],
    lastUpdated: "2026-08-24T11:30:00Z",
    crsOriginal: "EPSG:32644",
    attributes: { ward: "Ward 94", zone: "R-2", taxStatus: "Current" }
  },
  {
    id: "PCL-100452",
    village: "Villivakkam",
    surveyNo: "79/2A",
    landType: "Commercial",
    owner: "Metro Logistics Depot",
    areaSqm: 3180,
    status: "conflict",
    confidence: 49,
    lat: 13.1076,
    lng: 80.2003,
    polygon: plotRect(13.1076, 80.2003, 0.00068, 0.00112),
    sources: ["Bhu-Naksha", "Sale Deeds"],
    lastUpdated: "2026-08-24T16:10:00Z",
    crsOriginal: "EPSG:32644",
    conflictReason: "Recorded deed extent (2,740 sqm) differs by 13.8% from cadastral polygon (3,180 sqm).",
    attributes: { ward: "Ward 94", zone: "C-2", deedRef: "SD-2023-302" }
  },
  {
    id: "PCL-100453",
    village: "Villivakkam",
    surveyNo: "79/2B",
    landType: "Public",
    owner: "CMWSSB Utility Substation",
    areaSqm: 1420,
    status: "harmonized",
    confidence: 94,
    lat: 13.1048,
    lng: 80.2002,
    polygon: plotRect(13.1048, 80.2002, 0.00052, 0.00076),
    sources: ["Bhu-Naksha", "SoI Topo"],
    lastUpdated: "2026-08-23T15:40:00Z",
    crsOriginal: "EPSG:4326",
    attributes: { ward: "Ward 94", utilityType: "Water Pumping Station" }
  },
  {
    id: "PCL-100501",
    village: "Perambur",
    surveyNo: "210/1A",
    landType: "Residential",
    owner: "A. Prakash",
    areaSqm: 780,
    status: "harmonized",
    confidence: 91,
    lat: 13.1128,
    lng: 80.2332,
    polygon: plotRect(13.1128, 80.2332, 0.00044, 0.00058),
    sources: ["Bhu-Naksha", "Property Tax"],
    lastUpdated: "2026-08-24T09:50:00Z",
    crsOriginal: "EPSG:32644",
    attributes: { ward: "Ward 71", zone: "R-1", taxStatus: "Current" }
  },
  {
    id: "PCL-100502",
    village: "Perambur",
    surveyNo: "210/1B",
    landType: "Mixed Use",
    owner: "J. Fathima",
    areaSqm: 1340,
    status: "pending",
    confidence: 81,
    lat: 13.1128,
    lng: 80.2348,
    polygon: plotRect(13.1128, 80.2348, 0.00052, 0.00072),
    sources: ["Drone Survey", "Property Tax"],
    lastUpdated: "2026-08-25T11:28:00Z",
    crsOriginal: "EPSG:32644",
    attributes: { ward: "Ward 71", zone: "MU-1", resurveyBatch: "W12-B04" }
  },
  {
    id: "PCL-100503",
    village: "Perambur",
    surveyNo: "210/2",
    landType: "Residential",
    owner: "G. Narayanan",
    areaSqm: 1050,
    status: "conflict",
    confidence: 52,
    lat: 13.1142,
    lng: 80.234,
    polygon: plotRect(13.1142, 80.234, 0.0005, 0.00066),
    sources: ["Bhu-Naksha", "Property Tax"],
    lastUpdated: "2026-08-25T07:12:00Z",
    crsOriginal: "EPSG:32644",
    conflictReason: "Duplicate parcel identifier PCL-100503 mapped to two non-adjacent tax assessments.",
    attributes: { ward: "Ward 71", zone: "R-1", duplicateAssessment: "TX-71-904" }
  },
  {
    id: "PCL-100504",
    village: "Perambur",
    surveyNo: "211/3",
    landType: "Public",
    owner: "School Education Dept.",
    areaSqm: 3600,
    status: "harmonized",
    confidence: 97,
    lat: 13.1113,
    lng: 80.2339,
    polygon: plotRect(13.1113, 80.2339, 0.0007, 0.0012),
    sources: ["Bhu-Naksha", "SoI Topo", "Property Tax"],
    lastUpdated: "2026-08-23T16:15:00Z",
    crsOriginal: "EPSG:4326",
    attributes: { ward: "Ward 71", facility: "Municipal High School" }
  },
  {
    id: "PCL-100601",
    village: "Mogappair",
    surveyNo: "14/8A",
    landType: "Residential",
    owner: "C. Sundaram",
    areaSqm: 1180,
    status: "harmonized",
    confidence: 93,
    lat: 13.0846,
    lng: 80.1782,
    polygon: plotRect(13.0846, 80.1782, 0.00052, 0.0007),
    sources: ["Bhu-Naksha", "Sale Deeds"],
    lastUpdated: "2026-08-24T12:05:00Z",
    crsOriginal: "EPSG:32644",
    attributes: { ward: "Ward 92", zone: "R-2", deedRef: "SD-2020-771" }
  },
  {
    id: "PCL-100602",
    village: "Mogappair",
    surveyNo: "14/8B",
    landType: "Commercial",
    owner: "Sri Balaji Traders",
    areaSqm: 1920,
    status: "pending",
    confidence: 76,
    lat: 13.0846,
    lng: 80.1801,
    polygon: plotRect(13.0846, 80.1801, 0.00058, 0.00084),
    sources: ["Drone Survey", "Property Tax"],
    lastUpdated: "2026-08-25T11:30:00Z",
    crsOriginal: "EPSG:32644",
    attributes: { ward: "Ward 92", zone: "C-1", resurveyBatch: "W12-B05" }
  },
  {
    id: "PCL-100603",
    village: "Mogappair",
    surveyNo: "15/1",
    landType: "Agricultural",
    owner: "Unassigned (Legacy Sheet)",
    areaSqm: 2840,
    status: "unverified",
    confidence: null,
    lat: 13.0861,
    lng: 80.179,
    polygon: plotRect(13.0861, 80.179, 0.00065, 0.001),
    sources: ["SoI Topo"],
    lastUpdated: "2026-08-21T10:00:00Z",
    crsOriginal: "EPSG:4326",
    attributes: { ward: "Ward 92", note: "Single-source legacy polygon; no tax or deed match yet" }
  },
  {
    id: "PCL-100604",
    village: "Mogappair",
    surveyNo: "15/2",
    landType: "Mixed Use",
    owner: "Pending Digitization",
    areaSqm: 960,
    status: "unverified",
    confidence: 38,
    lat: 13.0831,
    lng: 80.1792,
    polygon: plotRect(13.0831, 80.1792, 0.00046, 0.00064),
    sources: ["Drone Survey"],
    lastUpdated: "2026-08-25T11:35:00Z",
    crsOriginal: "EPSG:32644",
    attributes: { ward: "Ward 92", note: "Raw orthophoto trace awaiting survey number cross-check" }
  }
];

export const initialConflicts = [
  {
    conflict_id: "CNF-2026-001",
    parcel_id: "PCL-100311",
    village: "Kolathur",
    surveyNo: "44/2",
    conflict_type: "geometry_overlap",
    severity: "critical",
    confidence: 0.91,
    description: "Drone resurvey boundary shifts 4.2 m east and overlaps adjacent parcel PCL-100313 by 18.4 sqm.",
    source_a: "Bhu-Naksha",
    source_b: "Drone Survey",
    value_a: "West edge 80.21655°E (0 sqm overlap)",
    value_b: "East shift +4.2 m (18.4 sqm overlap w/ PCL-100313)",
    detected_at: "2026-08-25T11:25:00Z",
    review_status: "open",
    review_note: ""
  },
  {
    conflict_id: "CNF-2026-002",
    parcel_id: "PCL-100452",
    village: "Villivakkam",
    surveyNo: "79/2A",
    conflict_type: "area_mismatch",
    severity: "high",
    confidence: 0.89,
    description: "Cadastral polygon area exceeds registered sale deed extent by 440 sqm (13.8% variance, above 5% threshold).",
    source_a: "Bhu-Naksha",
    source_b: "Sale Deeds",
    value_a: "3,180 sqm (reprojected polygon)",
    value_b: "2,740 sqm (Deed SD-2023-302)",
    detected_at: "2026-08-24T16:12:00Z",
    review_status: "open",
    review_note: ""
  },
  {
    conflict_id: "CNF-2026-003",
    parcel_id: "PCL-100450",
    village: "Villivakkam",
    surveyNo: "78/1C",
    conflict_type: "attribute_mismatch",
    severity: "high",
    confidence: 0.86,
    description: "Registered owner name and land-use classification differ between Property Tax and Sale Deeds.",
    source_a: "Property Tax",
    source_b: "Sale Deeds",
    value_a: "Owner: K. Devaraj · Land Use: Residential",
    value_b: "Owner: R. Selvam · Land Use: Commercial",
    detected_at: "2026-08-25T07:10:00Z",
    review_status: "under_review",
    review_note: "Deed mutation entry appears newer than FY25 tax roll."
  },
  {
    conflict_id: "CNF-2026-004",
    parcel_id: "PCL-100503",
    village: "Perambur",
    surveyNo: "210/2",
    conflict_type: "duplicate_id",
    severity: "critical",
    confidence: 0.94,
    description: "Parcel identifier PCL-100503 is linked to two distinct Property Tax assessments 140 m apart.",
    source_a: "Bhu-Naksha",
    source_b: "Property Tax",
    value_a: "1 polygon (Survey 210/2 · 1,050 sqm)",
    value_b: "2 assessments (TX-71-904 & TX-71-918)",
    detected_at: "2026-08-25T07:12:00Z",
    review_status: "open",
    review_note: ""
  },
  {
    conflict_id: "CNF-2026-005",
    parcel_id: "PCL-100313",
    village: "Kolathur",
    surveyNo: "44/2B",
    conflict_type: "geometry_overlap",
    severity: "high",
    confidence: 0.88,
    description: "Shared western boundary overlaps PCL-100311 by 18.4 sqm after UTM 44N to WGS84 transformation.",
    source_a: "Bhu-Naksha",
    source_b: "SoI Topo",
    value_a: "1,150 sqm (UTM 44N parcel ring)",
    value_b: "1,131.6 sqm net non-overlapping extent",
    detected_at: "2026-08-25T11:26:00Z",
    review_status: "flagged_for_survey",
    review_note: "Assigned to Ward 65 field surveyor for differential GPS check."
  },
  {
    conflict_id: "CNF-2026-006",
    parcel_id: "PCL-100311",
    village: "Kolathur",
    surveyNo: "44/2",
    conflict_type: "area_mismatch",
    severity: "medium",
    confidence: 0.79,
    description: "Computed parcel area differs by 145 sqm (6.9%) between municipal assessment and cadastral polygon.",
    source_a: "Property Tax",
    source_b: "Bhu-Naksha",
    value_a: "1,955 sqm (assessed plinth/plot)",
    value_b: "2,100 sqm (cadastral geometry)",
    detected_at: "2026-08-24T14:05:00Z",
    review_status: "open",
    review_note: ""
  },
  {
    conflict_id: "CNF-2026-007",
    parcel_id: "PCL-100602",
    village: "Mogappair",
    surveyNo: "14/8B",
    conflict_type: "attribute_mismatch",
    severity: "low",
    confidence: 0.72,
    description: "Minor zoning label divergence: labeled Commercial in Drone Survey metadata vs Mixed Use in tax roll.",
    source_a: "Drone Survey",
    source_b: "Property Tax",
    value_a: "Land Type: Commercial",
    value_b: "Land Type: Mixed Use",
    detected_at: "2026-08-25T11:30:00Z",
    review_status: "open",
    review_note: ""
  }
];

export const initialActivityFeed = [
  {
    id: "act-1",
    text: "Ward 12 Drone Survey sample standardized to EPSG:4326 (3 illustrative plots added)",
    time: "12 min ago",
    kind: "info"
  },
  {
    id: "act-2",
    text: "Geometry overlap flagged between PCL-100311 and PCL-100313 (Kolathur)",
    time: "48 min ago",
    kind: "conflict"
  },
  {
    id: "act-3",
    text: "Duplicate parcel ID check flagged on PCL-100503 (Perambur)",
    time: "2 hr ago",
    kind: "conflict"
  },
  {
    id: "act-4",
    text: "Anna Nagar West cadastral + tax records reconciled (4 sample parcels harmonized)",
    time: "5 hr ago",
    kind: "success"
  },
  {
    id: "act-5",
    text: "UTM Zone 44N → WGS 84 CRS validation completed for Bhu-Naksha demo batch",
    time: "1 day ago",
    kind: "success"
  }
];
