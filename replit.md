# SPG Community Lookup

## Overview

SPG Community Lookup is a web-based internal tool designed for call center agents to quickly view and filter information about senior living communities. The application provides a comprehensive interface for browsing community data and associated specialist information, with support for both CSV data import and complete direct web-based data entry and editing capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

The application follows a full-stack architecture with clear separation between frontend and backend components:

**Frontend**: React-based Single Page Application (SPA) built with TypeScript and Vite
**Backend**: Express.js REST API server with TypeScript
**Database**: PostgreSQL with Drizzle ORM for type-safe database operations
**UI Framework**: Shadcn/ui components with Tailwind CSS for styling
**State Management**: React Query for server state management

## Key Components

### Frontend Architecture

- **React + TypeScript**: Modern component-based architecture with type safety
- **Vite**: Fast build tool and development server
- **Routing**: Wouter for client-side routing
- **Styling**: Tailwind CSS with shadcn/ui component library
- **State Management**: TanStack React Query for server state caching and synchronization
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture

- **Express.js**: RESTful API server with middleware for request processing
- **TypeScript**: Full type safety across the server codebase
- **Database Layer**: Drizzle ORM with PostgreSQL dialect
- **File Upload**: Multer for handling CSV file uploads
- **Data Processing**: Custom CSV parsing and normalization utilities

### Database Schema

The application uses two main entities:

1. **Communities**: Stores comprehensive community information including:
   - Basic info (name, address, location details)
   - Care types (Independent Living, Assisted Living, Memory Care, etc.)
   - Pricing data (stored as JSON for flexibility)
   - Square footage information
   - Various fees (community, pet, garage, etc.)
   - Associated specialist information

2. **Specialists**: Stores community specialist information including:
   - Personal details (name, contact info)
   - Assigned communities
   - Service addresses

## Data Flow

1. **Data Import**: CSV files are uploaded through the frontend upload modal
2. **Processing**: Server processes CSV data using custom parsers and normalizers
3. **Storage**: Normalized data is stored in PostgreSQL via Drizzle ORM
4. **Retrieval**: Frontend queries data through REST API endpoints
5. **Caching**: React Query manages client-side caching and synchronization
6. **Display**: Data is rendered in card-based UI with filtering and search capabilities

## External Dependencies

### Production Dependencies
- **@neondatabase/serverless**: PostgreSQL database connectivity
- **@radix-ui/***: Headless UI components for accessibility
- **@tanstack/react-query**: Server state management
- **drizzle-orm**: Type-safe database ORM
- **csv-parse**: CSV file parsing
- **multer**: File upload handling
- **express**: Web server framework

### Development Dependencies
- **vite**: Build tool and development server
- **typescript**: Type checking and compilation
- **tailwindcss**: CSS framework
- **@types/***: TypeScript type definitions

## Deployment Strategy

The application is configured for deployment on Replit with the following setup:

1. **Development**: `npm run dev` starts both frontend and backend in development mode
2. **Production Build**: `npm run build` creates optimized production builds
3. **Production Start**: `npm start` serves the built application
4. **Database**: Uses Drizzle Kit for database migrations and schema management

The build process:
- Frontend builds to `dist/public` directory
- Backend builds to `dist` directory with ESM module format
- Static files are served by Express in production

### Key Architectural Decisions

1. **Monorepo Structure**: Frontend, backend, and shared code in single repository for easier development and deployment
2. **TypeScript Throughout**: Full type safety from database to UI components
3. **Flexible Data Storage**: JSON fields for complex pricing and square footage data to handle varied input formats
4. **In-Memory Fallback**: MemStorage implementation allows development without database setup
5. **Component-Based UI**: Modular React components with consistent design system
6. **RESTful API**: Standard HTTP methods for predictable API interactions

The application prioritizes ease of use for call center agents while maintaining flexibility for data import and management.

## Recent Changes

**July 16, 2025 - Complete Data Entry System Implementation**
- Expanded database schema with 100+ comprehensive fields from Community Data Entry Template
- Created full-featured community editor with tabbed interface (Basic Info, Property Details, Amenities, Services) 
- Added complete CRUD API endpoints for creating, updating, and deleting communities
- Built settings page for comprehensive community data management
- Implemented proper navigation system with settings access
- Added real geographic mapping with Leaflet integration matching Google Maps quality
- Maintained full backward compatibility with existing spreadsheet upload functionality

The system now supports both CSV data import and complete direct web-based data entry, eliminating dependence on spreadsheet-only workflows while preserving existing functionality.

**July 31, 2025 - Smart Data Update System Implementation**
- Added intelligent CSV update system with two strategies:
  1. **Incremental Update** (recommended): Only updates changed data, preserves existing records
  2. **Full Replacement**: Complete data refresh for major overhauls
- Implemented change detection for pricing, fees, unit counts, and specialist assignments
- Added comprehensive logging and reporting for data update operations
- Enhanced data integrity with address-based unique identification
- Supports both `node import-updated-data.js incremental` and `node import-updated-data.js full` commands

**July 31, 2025 - Fixed Data Import Issue**
- Resolved issue where 90 communities had missing names due to CSV column header mismatch
- Problem: CSV parser expected "Property Name" but some imports used "Community Name"
- Fixed parser to handle both "Property Name" and "Community Name" column formats
- Manually restored critical community names including IV Ankeny
- All communities now display properly with pricing data intact

**July 31, 2025 - CRITICAL ARCHITECTURAL LESSON: Complete Migration to Database-Only Storage**
- **Root Cause Identified**: MemStorage was the primary cause of persistent data contamination and mixing
- **Problem**: MemStorage was loading sample data and merging CSV files, causing corrupted display values like "??? (IL); $1200 (AL/MC)"
- **Solution**: Complete elimination of MemStorage architecture in favor of DatabaseStorage that reads EXCLUSIVELY from PostgreSQL
- **Implementation**: 
  - Nuclear database reset with clean table structure
  - Single CSV import with explicit field mapping to eliminate data mixing
  - Clean DatabaseStorage implementation using raw SQL queries to PostgreSQL
  - Complete removal of all MemStorage data loading and sample data contamination
- **Result**: Clean data display with correct values like "$1200 (AL/MC)" for Arbor Grove
- **CRITICAL LESSON**: Never use hybrid storage approaches - database should be the ONLY source of truth to prevent data contamination

**July 31, 2025 - Structured Field Mapping System Implementation**
- **Problem**: CSV import process was messy with too many variables and rules, causing field mismatches and missing data
- **Solution**: Implemented comprehensive field mapping system based on Community Platform Field Structure document
- **Key Components**:
  - `field-mapping-config.ts`: Complete 77-field structure organized by category (Basic Info, Pricing, Unit Sizes, Fees, Stats, Care & Services, Leasing)
  - `structured-csv-import.js`: Clean import system using position-based CSV access and explicit field mapping
  - **Field Categories**: 7 Basic Info + 28 Care Type Pricing + 15 Unit Sizes + 5 Fees + 9 Stats & Structure + 12 Care & Services + 1 Leasing = 77 total fields
- **Results**: 
  - 82/83 CSV columns properly mapped to database fields
  - 86 populated fields per community record (excellent coverage)
  - All 119 communities imported with correct names and complete data fidelity
  - Bayfield correctly shows at 3932 Monitor Road (not "Alma")
  - IV Waukee and all other communities display proper names
- **CRITICAL LESSON**: Structured field mapping eliminates data import confusion and ensures complete data fidelity

**August 5, 2025 - Complete Database Schema Expansion & UI Enhancement**
- **Achievement**: Successfully expanded database to accommodate all 113 CSV columns plus additional system fields (125 total)
- **Implementation Details**:
  - Created `add-all-columns.js` to systematically add all missing database columns 
  - Built `complete-single-file-import.js` for comprehensive data import with all 113 fields
  - Developed `community-detail-modal-complete.tsx` with 6-tab interface showing all fields
- **UI Enhancements**:
  - Overview tab: Basic info, fees, and comprehensive Medicaid details (including specifics)
  - Pricing tab: Dynamic display based on offered care types (AA, IL, EL, AL, MC)
  - Units tab: Complete unit counts and square footage for all room types
  - Amenities tab: Building features, kitchen/dining, meals by care type, laundry services
  - Care tab: Available care services
  - Details tab: Lease terms and parking availability
- **Data Integrity**: 100% successful import of all 119 communities with complete field coverage
- **User Request Fulfilled**: Database now has columns for every single CSV column, and UI properly displays all fields

**August 5, 2025 - Google Maps Integration with Real Geocoding**
- **Achievement**: Successfully integrated Google Maps API with accurate geocoding for all 119 communities
- **Implementation Details**:
  - Created `simple-geocode.js` script that geocoded all communities using Google Geocoding API
  - All 119 communities now have accurate latitude/longitude coordinates from their street addresses
  - Built professional Google Maps component with satellite/terrain views and search functionality
  - Added latitude, longitude, and geocodedAt fields to the database schema
- **Map Features**:
  - Interactive pins with detailed community information windows
  - Map type controls (roadmap, satellite, hybrid, terrain)
  - Search functionality to filter communities on the map
  - Proper zoom and centering on selected communities
  - Professional styling matching Google Maps standards
- **Critical Fix**: Added missing latitude/longitude fields to the shared schema to ensure coordinates are included in API responses
- **User API Key**: Integration uses user-provided Google Maps API key stored in Replit Secrets (note for handoff: company should replace with their own key)

**August 5, 2025 - Critical Data Quality Fix: State Mismatches**
- **Issue Discovered**: Three communities had incorrect state values causing wrong filtering:
  - IV Waterford: Listed as IA (Iowa) but located in MI (Michigan)
  - IV White Lake: Listed as IN (Indiana) but located in MI (Michigan)
  - IV Zionsville West: Listed as MI (Michigan) but located in IN (Indiana)
- **Root Cause**: Source CSV file contained incorrect state values that didn't match the addresses
- **Impact**: Communities appeared under wrong states when filtering, causing confusion for call center agents
- **Resolution**: 
  - Fixed all 3 state mismatches in database (MI, MI, IN respectively)
  - Created `fix-state-mismatches.js` utility script for future use
  - Verified no other state mismatches exist in the database
- **Prevention Plan Created**: `DATA_QUALITY_PREVENTION_PLAN.md` outlines validation steps for future imports
- **CRITICAL LESSON**: Always validate that state codes match the state in the address during CSV import to prevent data quality issues

**August 5, 2025 - Comprehensive Database Optimization & Code Quality Improvements**
- **Database Structure Fixes**:
  - Fixed all 108 state entries with trailing spaces using TRIM operation
  - Standardized all boolean fields to consistent "Yes"/"No" format (previously had Y, Yes, YES, N, No variations)
  - Added missing columns: `county` (for future expansion), `last_updated` (data freshness tracking), `data_complete` (quality flag)
  - Cleaned empty strings, "—", and "N/A" values to proper NULL
  - Fixed medicaid field mapping issue (was mapping to non-existent medicaid_accepted column)
- **Data Integrity Improvements**:
  - Implemented garage/carport fee logic - cleared fees where facilities marked as "No"
  - Validated care type consistency - cleared MC fields for communities not offering MC
  - All 119 communities now have complete required data (100% data_complete flag)
- **Frontend Enhancements**:
  - Added DataQualityBadge component showing data completeness on community cards
  - Created comprehensive data utilities in `data-utils.ts` for consistent formatting
  - Fixed filtering to handle trimmed states and use actual offer fields (offersAA, offersIL, etc.)
  - Ensured backward compatibility by providing both `medicaid` and `medicaidAccepted` fields
- **Code Quality**:
  - Modularized utilities: `frontend-fixes.tsx`, `data-utils.ts`, `data-quality-badge.tsx`
  - Improved type safety with proper field mapping
  - Created PROJECT_OPTIMIZATION_REPORT.md documenting all changes
- **CRITICAL FIX**: Resolved IV Waukee medicaid display issue - was field name mismatch between backend (medicaidAccepted) and frontend (medicaid)