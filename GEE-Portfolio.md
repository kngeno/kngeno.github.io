---
title: Google Earth Engine Apps
description: >
  Fifteen interactive Google Earth Engine apps for floods, drought, weather, soils,
  forests, rangelands, crops, water and cities across East Africa, by Kevin Ng'eno Kipyegon.
---

# Google Earth Engine Apps

**Satellite analytics for East Africa · Kevin Ng'eno Kipyegon**

Fifteen interactive apps written for the Google Earth Engine Code Editor. Each is one self-contained script with its own side panel: choose a country, county or city and a period, click run, and read the maps, charts and advisories. Results export to Google Drive as GeoTIFF, Shapefile or CSV.

They cover the questions I am most often asked on climate, agriculture and disaster projects: where did it flood, how bad is the drought, should farmers plant now, where is soil or forest being lost, and how much is the pasture or the city changing.

## At a glance

| | |
|---|---|
| Apps | 15 |
| Countries | Kenya, Uganda, Tanzania, Ethiopia, Somalia, Rwanda, Burundi, South Sudan, Eritrea, Djibouti |
| Sensors | Sentinel-1 SAR, Sentinel-2, MODIS (NDVI, LST, land cover), SRTM |
| Climate | CHIRPS daily rainfall, 2001–2020 baselines |
| Language | Earth Engine JavaScript API with `ui` widgets |
| Outputs | GeoTIFF, Shapefile, CSV, PNG and video exports to Google Drive |

## Apps

### Flood & disaster response

#### SAR Flood Extent Mapping
[`sar_flood_mapping_east_africa.js`](https://github.com/kngeno/gee-sar-flood-mapping-east-africa) · Kenya · Somalia · Uganda · Ethiopia

All-weather flood mapping with Sentinel-1 radar, which sees through cloud during the rains. Compares a pre- and post-event backscatter composite and reports flood extent, exposed population and flooded cropland per country.

- **Method:** UN-SPIDER recommended practice: speckle-filtered backscatter ratio, JRC permanent water and HydroSHEDS slope masks.
- **Data:** Sentinel-1 GRD, JRC Global Surface Water, GHSL population, MODIS land cover, HydroSHEDS
- **Outputs:** Flood raster (GeoTIFF, PNG), flood polygons (SHP), per-country statistics (CSV)
- **SDGs:** 1 · 2 · 11 · 13 · 15

#### Flood Damage Assessment: Kisumu County
[`kisumu_flood_mndwi.js`](https://github.com/kngeno/gee-kisumu-flood-mndwi) · Kisumu County, Kenya

Rapid flood damage assessment from cloud-masked Sentinel-2. MNDWI separates water; a Random Forest land cover map says what it flooded: cropland, built-up area or vegetation.

- **Method:** MNDWI (Xu 2006) with QA60 cloud mask; Random Forest on B2, B3, B4, B8 and NDVI into four classes.
- **Data:** Sentinel-2 SR, JRC Global Surface Water, GHSL population, HydroSHEDS
- **Outputs:** Flood and classification rasters (GeoTIFF), flood polygons (SHP), damage table (CSV)
- **SDGs:** 1 · 2 · 3 · 11 · 13

#### Kenya Lakes Water Level Monitor
[`kenya_lake_monitor.js`](https://github.com/kngeno/gee-kenya-lake-monitor) · Victoria · Bogoria · Baringo · Naivasha · Nakuru · Elementaita · Turkana

Tracks the swelling and recession of seven Rift Valley and Lake Victoria shorelines, and what the change touches: displaced population, inundated cropland and built-up land.

- **Method:** Sentinel-2 MNDWI change between two periods; long-term trend from JRC Monthly Water History 2000–2021.
- **Data:** Sentinel-2 SR, JRC Monthly Water History, ESA WorldCover, GHSL population
- **Outputs:** Gain and loss raster (GeoTIFF), impact polygons (SHP), all-lake comparison (CSV)
- **SDGs:** 1 · 2 · 6 · 11 · 13 · 15

### Climate & weather

#### East Africa Weather Monitor & Advisory
[`east_africa_weather_monitor.js`](https://github.com/kngeno/gee-east-africa-weather-monitor) · 10 countries, Kenya to Djibouti

Monthly rainfall, land surface temperature and NDVI anomalies against a 2001–2020 baseline, turned into a three-level advisory for each of ten countries, with cross-country comparison charts.

- **Method:** Same-month anomalies vs the 2001–2020 baseline; thresholds set the advisory level.
- **Data:** CHIRPS, MODIS LST, MODIS NDVI, FAO GAUL
- **Outputs:** Anomaly rasters (GeoTIFF), country advisories (CSV)
- **SDGs:** 1 · 2 · 11 · 13 · 15 · 17

#### Agricultural Drought Monitor (VHI)
[`kenya_drought_vhi.js`](https://github.com/kngeno/gee-kenya-drought-vhi) · Any Kenya county

Kogan’s Vegetation Health Index for any county and year, classed from extreme drought to none, with time-series charts and an animation of the season.

- **Method:** Vegetation Condition and Temperature Condition indices from MODIS NDVI and LST against 2001–2020.
- **Data:** MODIS NDVI, MODIS LST, FAO GAUL
- **Outputs:** VHI, VCI and TCI rasters (GeoTIFF), time-series animation (video), statistics (CSV)
- **SDGs:** 1 · 2 · 13 · 15

#### Climate-Smart Agriculture Advisory
[`climate_smart_agriculture_advisory.js`](https://github.com/kngeno/gee-climate-smart-agriculture-advisory) · Kenya · Uganda · Tanzania · Ethiopia · Rwanda · Burundi

Turns rainfall onset, vegetation and temperature into planting advice a farmer can act on, for maize, beans, sorghum, wheat and millet, with a drought risk index and expected return on inputs.

- **Method:** CHIRPS rainfall vs long-term mean, NDVI suitability, LST limits per crop, NDVI–yield regression for ROI.
- **Data:** CHIRPS, MODIS NDVI, MODIS LST, FAO GAUL
- **Outputs:** Suitability raster (GeoTIFF), advisory table (CSV)
- **SDGs:** 1 · 2 · 8 · 12 · 13

### Land, soil & restoration

#### Soil Loss Estimation (RUSLE)
[`kenya_soil_loss_rusle.js`](https://github.com/kngeno/gee-kenya-soil-loss-rusle) · Any Kenya county

All five RUSLE factors computed on the fly from global datasets, so soil-loss hotspots for conservation and restoration planning need no desktop GIS.

- **Method:** Rainfall erosivity from CHIRPS, erodibility from SoilGrids, slope length from SRTM and flow accumulation, cover from NDVI and WorldCover.
- **Data:** CHIRPS, SoilGrids, SRTM, HydroSHEDS, MODIS NDVI, ESA WorldCover
- **Outputs:** Soil loss and factor rasters (GeoTIFF), risk class table (CSV)
- **SDGs:** 2 · 6 · 13 · 15

#### Deforestation & Land Cover Change
[`deforestation_land_cover_change.js`](https://github.com/kngeno/gee-deforestation-land-cover-change) · East African countries and Kenya counties

Annual forest loss from 2001 to 2023 with a carbon estimate, showing where and when loss accelerated for any country or Kenya county.

- **Method:** Hansen Global Forest Change v1.11; IPCC Tier 1 carbon with an editable default of 310 tCO₂e/ha.
- **Data:** Hansen GFC 2023, ESA WorldCover, MODIS NDVI, FAO GAUL
- **Outputs:** Loss raster (GeoTIFF), annual loss and carbon table (CSV)
- **SDGs:** 2 · 6 · 11 · 13 · 15

#### Restoration Suitability & Carbon DST
[`restore_africa_kenya.js`](https://github.com/kngeno/gee-restore-africa-kenya) · Any Kenya county

Site screening for the Restore Africa programme’s intervention types: agroforestry, silvopastoral systems and farmer-managed natural regeneration, with protected-area and recent-loss exclusions, then 20-year carbon and NPV projections.

- **Method:** Eligibility from WorldCover classes; exclusions from WDPA and Hansen loss; IPCC Tier 1 carbon; 20-year NPV.
- **Data:** ESA WorldCover, Hansen GFC 2023, WDPA, FAO GAUL
- **Outputs:** Eligibility and exclusion rasters (GeoTIFF), site indicators (CSV)
- **SDGs:** 1 · 2 · 8 · 13 · 15 · 17

#### Rangeland & Pasture Health Monitor
[`rangeland_pasture_monitor.js`](https://github.com/kngeno/gee-rangeland-pasture-monitor) · Kenya · Uganda · Ethiopia · Tanzania · Somalia

A Rangeland Condition Index and carrying capacity (TLU/km²) for pastoral areas, classed Good, Fair, Poor or Crisis to support destocking and migration decisions.

- **Method:** Composite of NDVI biomass proxy, CHIRPS rainfall deficit and LST anomaly vs 2001–2020.
- **Data:** MODIS NDVI, CHIRPS, MODIS LST, FAO GAUL
- **Outputs:** Condition raster (GeoTIFF), pasture statistics (CSV)
- **SDGs:** 1 · 2 · 8 · 13 · 15

### Agriculture & food security

#### Crop Area Estimation & Yield Prediction
[`kenya_crop_mapping.js`](https://github.com/kngeno/gee-kenya-crop-mapping) · Any Kenya county

Sentinel-2 crop type map for maize, beans, wheat, sorghum and tea, with area per crop and an in-season yield estimate, for every field rather than a survey sample.

- **Method:** Random Forest (50 trees) on Sentinel-2 bands plus NDVI, EVI and LSWI; NDVI–yield coefficients from Kenya FAOSTAT 2010–2020.
- **Data:** Sentinel-2 SR, MODIS NDVI, FAOSTAT, FAO GAUL
- **Outputs:** Crop map (GeoTIFF), area and yield by crop (CSV)
- **SDGs:** 1 · 2 · 9 · 12 · 13

#### Smallholder Farm Profitability & ROI
[`smallholder_farm_roi.js`](https://github.com/kngeno/gee-smallholder-farm-roi) · Any Kenya county

Satellite-informed farm budgets for seven crops. Farm size, input costs and prices are editable, and a sensitivity chart shows the NDVI level at which the season breaks even.

- **Method:** Peak-season MODIS NDVI into an NDVI–yield regression; revenue, cost and breakeven per hectare.
- **Data:** MODIS NDVI, FAOSTAT, FAO GAUL
- **Outputs:** Yield raster (GeoTIFF), profitability table (CSV)
- **SDGs:** 1 · 2 · 8 · 10 · 12

### Water & urban

#### Water Access & Resource Monitor
[`water_access_monitor.js`](https://github.com/kngeno/gee-water-access-monitor) · Kenya counties and East Africa

Surface water coverage and seasonality, the share of people living within 2 km of water, a rainfall trend and a water stress class, for WASH targeting and dryland water planning.

- **Method:** JRC water occurrence buffered 2 km and overlaid on GHSL population; CHIRPS rainfall trend.
- **Data:** JRC Global Surface Water, GHSL population, CHIRPS, FAO GAUL
- **Outputs:** Water and proximity rasters (GeoTIFF), stress indicators (CSV)
- **SDGs:** 1 · 2 · 3 · 6 · 11 · 13

#### Urban Growth & Heat Island Monitor
[`urban_growth_heat_monitor.js`](https://github.com/kngeno/gee-urban-growth-heat-monitor) · 10 cities: Nairobi, Kampala, Addis Ababa, Dar es Salaam and more

Built-up extent by year, urban heat island intensity, green space ratio and population density for ten East African cities.

- **Method:** Dynamic World built-up class per year; MODIS LST in the city minus a rural ring that excludes built-up pixels.
- **Data:** Dynamic World, MODIS LST, MODIS NDVI, GHSL population
- **Outputs:** Built-up, LST and NDVI rasters (GeoTIFF), city indicators (CSV)
- **SDGs:** 1 · 3 · 11 · 13 · 15

### Impact monitoring

#### SDG & ESG Impact Dashboard
[`sdg_impact_dashboard.js`](https://github.com/kngeno/gee-sdg-impact-dashboard) · 10 East African countries

Combines satellite indicators into 0–100 scores for five SDGs for any country and year, as evidence for donor reporting and impact measurement.

- **Method:** Rainfall, vegetation, heat, forest loss and surface water indicators normalised into SDG proxy scores.
- **Data:** CHIRPS, MODIS NDVI, MODIS LST, Hansen GFC 2023, JRC Global Surface Water
- **Outputs:** Indicator raster (GeoTIFF), SDG scores (CSV)
- **SDGs:** 2 · 6 · 11 · 13 · 15

## SDG coverage

Counted from the SDG alignment each script declares in its header.

| SDG | Apps |
|---|---|
| SDG 2: Zero Hunger | 14 |
| SDG 13: Climate Action | 14 |
| SDG 1: No Poverty | 12 |
| SDG 15: Life on Land | 10 |
| SDG 11: Sustainable Cities | 8 |
| SDG 6: Clean Water | 5 |
| SDG 8: Decent Work | 4 |
| SDG 3: Good Health | 3 |
| SDG 12: Responsible Production | 3 |
| SDG 17: Partnerships | 2 |
| SDG 9: Industry & Innovation | 1 |
| SDG 10: Reduced Inequalities | 1 |

## Datasets

| Dataset | Earth Engine asset | Resolution |
|---|---|---|
| Sentinel-1 GRD | `COPERNICUS/S1_GRD` | 10 m |
| Sentinel-2 surface reflectance | `COPERNICUS/S2_SR_HARMONIZED` | 10 m |
| MODIS NDVI 16-day | `MODIS/061/MOD13A2` | 1 km |
| MODIS LST 8-day | `MODIS/061/MOD11A2` | 1 km |
| MODIS land cover | `MODIS/061/MCD12Q1` | 500 m |
| CHIRPS daily rainfall | `UCSB-CHG/CHIRPS/DAILY` | ~5.5 km |
| Hansen Global Forest Change v1.11 | `UMD/hansen/global_forest_change_2023_v1_11` | 30 m |
| JRC Global Surface Water v1.4 | `JRC/GSW1_4/GlobalSurfaceWater`, `JRC/GSW1_4/MonthlyHistory` | 30 m |
| ESA WorldCover v200 | `ESA/WorldCover/v200` | 10 m |
| Dynamic World | `GOOGLE/DYNAMICWORLD/V1` | 10 m |
| SoilGrids | `projects/soilgrids-isric/*` | 250 m |
| SRTM | `USGS/SRTMGL1_003` | 30 m |
| HydroSHEDS | `WWF/HydroSHEDS/*` | 90 m–500 m |
| GHSL population 2020 | `JRC/GHSL/P2023A/GHS_POP/2020` | 100 m |
| WDPA protected areas | `WCMC/WDPA/current/polygons` | vector |
| FAO GAUL 2015, LSIB | `FAO/GAUL/2015/*`, `USDOS/LSIB_SIMPLE/2017` | vector |

## Engineering notes

- Charts over large areas are built from `evaluate()` callbacks rather than `ui.Chart.image.*`, which runs out of memory over counties and countries.
- `reduceRegion` runs with `bestEffort: true` and a scale of at least 500 m for county and country areas.
- Population totals are density × pixel area, because summing raw GHSL counts at a coarser scale under-counts.
- Kenya county lookups match GAUL name variants and report an error instead of silently returning an empty boundary.
- Datasets are on current collections: MODIS Collection 6.1, JRC GSW 1.4, GHSL R2023A.

## Running an app

1. Sign in at [code.earthengine.google.com](https://code.earthengine.google.com) (a free Earth Engine account is needed).
2. Open the app's GitHub repository (linked under its name above), copy the `.js` file into a new script and click **Run**.
3. Set the area and period in the side panel and run the analysis.
4. Start exports from the **Tasks** tab; they land in Google Drive.

---

*Kevin Ng'eno Kipyegon · [kngeno.github.io](https://kngeno.github.io/#earth-engine)*
