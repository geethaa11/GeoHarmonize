# 🗺️ GeoHarmonize
### Multi-Source Geospatial Data Integration & Harmonization for Urban Land Records

**GeoHarmonize** is a geospatial data integration platform developed to address inconsistencies across multiple sources of urban land records through standardized data processing, spatial conflict detection, and interactive GIS-based visualization.

The platform aims to bring fragmented cadastral, survey, and municipal land records into a unified framework, making discrepancies easier to identify, review, and manage.

Developed for **Smart India Hackathon 2026 – SIH26013**.

---

## 🌍 Problem Statement

Urban land records are often maintained across multiple independent sources, resulting in:

- Inconsistent land parcel boundaries and geometries.
- Differences in recorded land area and property attributes.
- Duplicate or conflicting parcel identifiers.
- Fragmented data formats and representations.
- Difficulty identifying and resolving discrepancies across datasets.

GeoHarmonize addresses these challenges through a structured geospatial data pipeline that standardizes incoming records and identifies inconsistencies for further review.

## 🎯 Project Objectives

- **Data Integration:** Consolidate land records from cadastral, survey, and municipal sources.
- **Data Standardization:** Transform heterogeneous records into a consistent schema.
- **Geospatial Harmonization:** Normalize spatial representations and parcel attributes.
- **Conflict Detection:** Identify discrepancies such as area mismatches, geometry overlaps, attribute mismatches, and duplicate identifiers.
- **GIS Visualization:** Present harmonized records and detected conflicts through an interactive dashboard.
- **Human-Assisted Verification:** Enable users to inspect and review flagged records.

## ✨ Key Features

### 1. Multi-Source Data Integration
- Supports multiple land-record data sources.
- Processes heterogeneous datasets through an ETL workflow.
- Maps source-specific attributes into a unified parcel schema.

### 2. Geospatial Data Standardization
- Standardizes parcel attributes and land classifications.
- Converts spatial geometries into a consistent representation.
- Uses Well-Known Text (WKT) for geometry exchange.
- Maintains source information and data confidence.

### 3. Intelligent Conflict Detection
Identifies different categories of inconsistencies:

| Conflict Type | Description |
|---|---|
| Area Mismatch | Differences in recorded parcel areas |
| Geometry Overlap | Overlapping spatial boundaries |
| Attribute Mismatch | Conflicting parcel information |
| Duplicate ID | Repeated parcel identifiers |

Conflicts are categorized by severity to support systematic review.

### 4. Interactive GIS Dashboard
- Geographic visualization of land parcels.
- Map-based exploration of parcel records.
- Status-based filtering and visualization.
- Dashboard summaries and analytical charts.

### 5. Parcel Management & Verification
- Searchable land-record tables.
- Parcel status tracking.
- Conflict inspection and review actions.
- Structured representation of harmonized records.

## 🏗️ System Architecture

GeoHarmonize follows a modular architecture that separates data ingestion, backend processing, conflict detection, and visualization.

```text
       Multiple Data Sources
    ┌─────────┬─────────┬─────────┐
    │Cadastral│ Survey  │Municipal│
    └────┬────┴────┬────┴────┬────┘
         └─────────┼─────────┘
                   |
                   v
          Geospatial ETL Pipeline
                   |
                   v
          Data Standardization
                   |
                   v
          Backend API Services
                   |
          ┌────────┴────────┐
          |                 |
          v                 v
    Spatial Database   Conflict Detection
          |                 |
          └────────┬────────┘
                   |
                   v
          Harmonized Records
                   |
                   v
          Interactive GIS Dashboard
                   |
                   v
          Visualization & Review
```

## 🔬 Data Processing Workflow

The platform organizes geospatial processing into the following stages:

1. **Data Ingestion:** Collect land-record datasets from different sources.
2. **Preprocessing:** Inspect and prepare incoming records.
3. **Normalization:** Standardize attributes, classifications, and geometries.
4. **Schema Validation:** Validate records against the shared parcel data structure.
5. **Conflict Analysis:** Identify discrepancies between corresponding records.
6. **Data Harmonization:** Organize standardized records and conflict information.
7. **Visualization:** Present parcel information and detected inconsistencies for review.

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React 18, JavaScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Mapping | Leaflet, React Leaflet |
| Data Visualization | Recharts |
| Backend | Python, FastAPI |
| Data Processing | Pandas, GeoPandas |
| Database Integration | SQLAlchemy, GeoAlchemy2 |
| Spatial Database | PostgreSQL, PostGIS |
| Validation | Pydantic |
| Testing | Pytest |
| Containerization | Docker, Docker Compose |
| Version Control | Git, GitHub |

## 📁 Repository Structure

```text
GeoHarmonize/
│
├── .github/
│   └── workflows/
│
├── conflict_detection_sih26013/
│   └── conflict_detection/
│
├── demo_data/
├── raw_data/
├── standardized_data/
│
├── etl/
├── src/
├── tests/
│
├── main.py
├── models.py
├── schemas.py
├── database.py
├── parcels.py
├── conflicts.py
├── verification.py
│
├── generate_demo_data.py
├── generate_raw_demo_data.py
├── process_demo_data.py
│
├── API_CONTRACT.md
├── INTEGRATION.md
├── requirements.txt
├── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Python 3.10+
- Node.js and npm
- PostgreSQL with PostGIS (for spatial database integration)
- Docker and Docker Compose (for containerized database setup)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/geethaa11/GeoHarmonize.git
cd GeoHarmonize
```

### 2. Set Up the Python Environment

Create a virtual environment:

```bash
py -m venv venv
```

Activate it on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file using the provided example:

```bash
copy .env.example .env
```

Configure the required database connection details and environment-specific settings.

### 4. Start the Database

If using Docker Compose:

```bash
docker-compose up -d
```

### 5. Run the Backend

From the repository root:

```bash
py -m uvicorn main:app --reload
```

### 6. Run the Frontend

Install frontend dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL provided by Vite, typically:

```text
http://localhost:5173
```

### 7. Build for Production

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

## 📡 API & Integration

The project defines a shared API contract to coordinate communication between the data-processing, backend, conflict-detection, and frontend modules.

The API contract covers:

- Parcel ingestion and retrieval.
- Individual parcel lookup.
- Conflict retrieval.
- Conflict detail lookup.
- Standardized parcel and conflict schemas.

For detailed specifications, refer to:

- [API Contract](API_CONTRACT.md)
- [Integration Guide](INTEGRATION.md)

## 🧪 Testing

The repository includes a test suite for validating project components.

Run the tests using:

```bash
pytest
```

## 👥 Team

**Team WHAT IF?**

- **Team ID:** TQ-1787301581589
- **Problem Statement ID:** SIH26013
- **Event:** Smart India Hackathon 2026

Developed collaboratively through modular development, integration, and testing of the project's geospatial processing and visualization components.

## 📌 Project Status

GeoHarmonize is a collaborative development project involving multiple independently developed components and repositories.

The project focuses on integrating geospatial data processing, backend services, conflict detection, and GIS-based visualization into a unified system.

Some components and integrations may be under active development. Refer to the API contract and integration documentation for the current module specifications.

---

<p align="center">
  <b>GeoHarmonize 🗺️</b>
  <br/>
  <i>Bringing fragmented land records together through geospatial intelligence.</i>
</p>
