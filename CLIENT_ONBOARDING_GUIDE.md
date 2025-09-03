# SPG Community Lookup - Client Onboarding Guide

## Welcome! 🏢

This guide will help you understand and manage your SPG Community Lookup system. This tool was built specifically for your call center agents to quickly access information about 119 senior living communities.

---

## Table of Contents
1. [What This App Does](#what-this-app-does)
2. [Getting Started](#getting-started)
3. [Using the Application](#using-the-application)
4. [Managing Community Data](#managing-community-data)
5. [Technical Handoff](#technical-handoff)
6. [Troubleshooting](#troubleshooting)
7. [Support & Maintenance](#support--maintenance)

---

## What This App Does

SPG Community Lookup is your central hub for senior living community information. It provides:

- **Quick Search**: Find communities by name, state, or care type
- **Interactive Map**: Visual location of all 119 communities with Google Maps
- **Detailed Information**: Complete community profiles including:
  - Pricing for different care levels
  - Available amenities and services
  - Contact information and specialists
  - Unit sizes and availability
  - Medicaid acceptance status
- **Data Management**: Upload and update community information via Excel/CSV files

---

## Getting Started

### Accessing the Application

1. **URL**: `https://spgcommunitylookup.replit.app` (or your custom domain)
2. **Browser**: Works best with Chrome, Firefox, Safari, or Edge
3. **No Login Required**: No Replit account needed - just open the link!

### First Time Setup

**Good news - there's NO setup required!** Just open the URL and start using the app.

**Note about Google Maps**: The maps currently work fine. If you ever need your own Google Maps API key (for billing control), we can help you update it later.

2. **Verify Database Connection**:
   - PostgreSQL database is already set up and populated
   - All 119 communities are loaded and ready

---

## Using the Application

### Main Features

#### 1. Community Cards View (Default)
- See all communities as cards
- Each card shows:
  - Community name and address
  - Care types offered (IL, AL, MC, etc.)
  - Basic pricing information
  - Contact details
- Click any card to see full details

#### 2. Map View
- Interactive Google Maps with all 119 community pins
- Click any pin to see community details
- Use search bar to filter what's shown on map
- Map controls for different views (satellite, terrain, etc.)

#### 3. Search & Filters
Located at the top of the page:
- **Search Bar**: Type community name or city
- **State Filter**: Select specific states
- **Care Type Filters**: 
  - AA (Active Adult)
  - IL (Independent Living)
  - AL (Assisted Living)
  - MC (Memory Care)
  - EL (Enhanced Living)

#### 4. Community Details Modal
When you click "View Details" on any community:
- **Overview Tab**: Basic info, fees, Medicaid details
- **Pricing Tab**: Detailed pricing by care type
- **Units Tab**: Room types and square footage
- **Amenities Tab**: Building features, meals, services
- **Care Tab**: Available care services
- **Details Tab**: Lease terms and parking

### For Call Center Agents

Train your agents to:
1. Use the search bar for quick lookups during calls
2. Filter by state when callers know their preferred location
3. Filter by care type based on caller's needs
4. Click "View Details" for comprehensive information
5. Use the Map View to show communities near specific locations

---

## Managing Community Data

### Current Data

Your database contains 119 communities with complete information including:
- All pricing tiers
- Unit configurations
- Amenities and services
- Contact information
- Geographic coordinates for mapping

### Updating Data

#### Method 1: Excel/CSV Upload (Recommended)

1. **Prepare Your Spreadsheet**:
   - Use the existing format from `COMPLETE SPG Info.xlsx`
   - Ensure column headers match exactly
   - Verify state codes match the addresses

2. **Upload Process**:
   - Click "Settings" in the navigation
   - Select "Upload Communities CSV"
   - Choose your file
   - System will validate and import

3. **Important Column Names**:
   - Property Name (required)
   - Street Address, City, State, Zip Code
   - Care type columns (Offers AA, Offers IL, etc.)
   - Pricing columns (AA Pricing, IL Pricing, etc.)
   - See `RECOMMENDED_CSV_FIELDS.md` for complete list

#### Method 2: Manual Entry (Individual Communities)

1. Navigate to Settings
2. Click "Add New Community"
3. Fill in the required fields
4. Save changes

### Data Quality Checks

Before uploading new data:
- ✅ Verify state codes match the state in addresses
- ✅ Check for duplicate communities
- ✅ Ensure phone numbers are formatted consistently
- ✅ Validate that pricing includes dollar signs or numbers only

---

## Technical Handoff

### How Your App Works

**It's just a website!** Your SPG Community Lookup is:
- Already running and ready to use
- No accounts or logins needed
- Just bookmark the URL and use it
- Database and hosting all included

### Getting Your Own Copy

**For Complete Ownership**: 
- We provide you with a GitHub repository containing all the code
- You import it to your personal Replit account (free signup)
- Deploy from your account so all billing goes to you
- Estimated hosting costs: $10-30/month depending on usage
- No Teams account required - personal account works fine

### About the Google Maps Feature

The maps are currently working fine with our API key. If you later want your own key (for billing control), just let us know and we can help update it. This is completely optional - the app works as-is.

### Your Data

- All 119 communities are loaded and ready
- Database backs up automatically
- Upload new data anytime via CSV

### Project Structure

```
/client          - Frontend React application
/server          - Backend Express API
/shared          - Shared TypeScript definitions
/attached_assets - Uploaded files and data
```

### Key Files

- `complete_spg_new.csv` - Master data file with all communities
- `DATA_UPDATE_GUIDE.md` - How to update data
- `DATA_QUALITY_PREVENTION_PLAN.md` - Preventing data issues
- `PROJECT_OPTIMIZATION_REPORT.md` - Technical improvements made

---

## Troubleshooting

### Common Issues & Solutions

#### Communities showing in wrong state
- **Cause**: State code doesn't match address
- **Fix**: Run `node fix-state-mismatches.js`
- **Prevention**: Validate data before import

#### Map not loading
- **Cause**: Temporary internet issue
- **Fix**: Refresh the page or contact support

#### Data not updating after upload
- **Cause**: CSV format mismatch
- **Fix**: Ensure column headers exactly match template
- **Check**: Look for error messages during upload

#### Search not finding communities
- **Cause**: Extra spaces in data
- **Fix**: Database has been cleaned, but check new imports

### Error Messages Guide

| Error | Meaning | Solution |
|-------|---------|----------|
| "No communities found" | Filters too restrictive | Broaden search criteria |
| "Failed to load map" | API key issue | Check Google Maps API key |
| "Upload failed" | CSV format issue | Verify column headers match |
| "Database connection error" | PostgreSQL issue | Check Replit database status |

---

## Support & Maintenance

### Regular Maintenance Tasks

#### Weekly
- Verify all communities display correctly
- Check that search and filters work
- Test map functionality

#### Monthly
- Review Google Maps API usage/billing
- Check for data update requests
- Verify database backups are running

#### As Needed
- Upload updated community data
- Add new communities
- Update pricing information

### Getting Help

1. **Application Issues**:
   - Check this guide first
   - Review error messages
   - Check Replit status page

2. **Data Issues**:
   - Refer to `DATA_UPDATE_GUIDE.md`
   - Use validation scripts before importing

3. **Technical Support**:
   - Replit documentation: https://docs.replit.com
   - Google Maps documentation: https://developers.google.com/maps

### Important Contacts

- **Replit Support**: Available through your Replit account
- **Google Cloud Support**: For Maps API issues
- **Database**: Managed by Replit (automatic)

---

## Best Practices

### For Administrators

1. **Always backup data** before major updates
2. **Test uploads** with a small batch first
3. **Document changes** made to the system
4. **Train agents** on new features

### For Call Center Agents

1. **Use filters** to narrow results quickly
2. **Keep community details modal open** during calls
3. **Bookmark** frequently accessed communities
4. **Report** any data discrepancies immediately

### Data Management

1. **Maintain a master spreadsheet** as source of truth
2. **Schedule regular updates** (monthly recommended)
3. **Validate before importing** to prevent errors
4. **Keep historical versions** of data files

---

## Quick Reference Card

### Keyboard Shortcuts
- `Ctrl/Cmd + K`: Focus search bar
- `Escape`: Close modal windows

### Filter Combinations
- **Memory Care in Ohio**: Select OH + MC filter
- **All IL in Michigan**: Select MI + IL filter
- **Medicaid communities**: Look for Medicaid badge

### Common Tasks
- **Find nearest community**: Use Map View, zoom to area
- **Compare pricing**: Open multiple cards, view pricing tab
- **Check availability**: View Units tab in details modal

---

## Appendix

### Glossary of Terms

- **AA**: Active Adult (55+ communities)
- **IL**: Independent Living
- **AL**: Assisted Living
- **MC**: Memory Care
- **EL**: Enhanced Living
- **CSV**: Comma-Separated Values (spreadsheet format)
- **API**: Application Programming Interface

### File Formats Accepted

- `.csv` - Comma-separated values
- `.xlsx` - Excel 2007+ format
- `.xls` - Older Excel format

### System Requirements

- Modern web browser (Chrome, Firefox, Safari, Edge)
- Stable internet connection
- Screen resolution: 1024x768 minimum

---

## Final Notes

This application was custom-built for your organization's specific needs. It currently manages information for 119 senior living communities and can scale as needed.

Remember to:
- 🔑 Replace the Google Maps API key immediately
- 📊 Keep your data current with regular updates
- 👥 Train your team on using all features
- 📝 Document any issues or enhancement requests

Thank you for choosing this solution for your community lookup needs!

---

*Last Updated: August 2025*
*Version: 1.0*