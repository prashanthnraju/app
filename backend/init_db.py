"""
Initialize database with power stations and sample data
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

async def init_database():
    mongo_url = os.environ['MONGO_URL']
    client = AsyncIOMotorClient(mongo_url)
    db = client[os.environ['DB_NAME']]
    
    # Power stations data
    power_stations = [
        {
            "id": "rtps",
            "name": "Raichur Thermal Power Station",
            "abbreviation": "RTPS",
            "capacity": "7x210 MW & 1x250 MW",
            "description": "Coal-based thermal power plant with comprehensive documentation system"
        },
        {
            "id": "ytps",
            "name": "Yermarus Thermal Power Station",
            "abbreviation": "YTPS",
            "capacity": "2x800 MW",
            "description": "Super critical thermal power station with advanced control systems"
        },
        {
            "id": "btps",
            "name": "Bellary Thermal Power Station",
            "abbreviation": "BTPS",
            "capacity": "2x500 MW & 1x700 MW",
            "description": "Super thermal power plant with modern infrastructure and technology"
        },
        {
            "id": "bwte",
            "name": "Bidadi Waste To Energy",
            "abbreviation": "BWTE",
            "capacity": "11.5 MW",
            "description": "Innovative waste-to-energy facility converting municipal solid waste to power"
        },
        {
            "id": "yccp",
            "name": "Yelahanka Combined Cycle Plant",
            "abbreviation": "YCCP",
            "capacity": "370.05 MW",
            "description": "State-of-the-art gas-based combined cycle power plant with high efficiency"
        }
    ]
    
    # Check if power stations already exist
    existing_count = await db.power_stations.count_documents({})
    if existing_count == 0:
        await db.power_stations.insert_many(power_stations)
        print(f"✓ Inserted {len(power_stations)} power stations")
    else:
        print(f"✓ Power stations already exist ({existing_count} records)")
    
    # Create sample folders for RTPS
    sample_folders = [
        {
            "id": "rtps-electrical",
            "name": "01. Electrical Systems",
            "parent_id": None,
            "power_station_id": "rtps",
            "type": "folder",
            "created_at": "2024-01-15T10:00:00Z",
            "created_by": "System Admin"
        },
        {
            "id": "rtps-mechanical",
            "name": "02. Mechanical Systems",
            "parent_id": None,
            "power_station_id": "rtps",
            "type": "folder",
            "created_at": "2024-01-15T10:00:00Z",
            "created_by": "System Admin"
        },
        {
            "id": "rtps-civil",
            "name": "03. Civil Works",
            "parent_id": None,
            "power_station_id": "rtps",
            "type": "folder",
            "created_at": "2024-01-15T10:00:00Z",
            "created_by": "System Admin"
        },
        {
            "id": "rtps-instrumentation",
            "name": "04. Instrumentation",
            "parent_id": None,
            "power_station_id": "rtps",
            "type": "folder",
            "created_at": "2024-01-15T10:00:00Z",
            "created_by": "System Admin"
        }
    ]
    
    # Create sample folders for YTPS
    ytps_folders = [
        {
            "id": "ytps-electrical",
            "name": "01. Electrical Systems",
            "parent_id": None,
            "power_station_id": "ytps",
            "type": "folder",
            "created_at": "2024-01-15T10:00:00Z",
            "created_by": "System Admin"
        },
        {
            "id": "ytps-boiler",
            "name": "02. Boiler Systems",
            "parent_id": None,
            "power_station_id": "ytps",
            "type": "folder",
            "created_at": "2024-01-15T10:00:00Z",
            "created_by": "System Admin"
        }
    ]
    
    all_folders = sample_folders + ytps_folders
    
    existing_folders = await db.folders.count_documents({})
    if existing_folders == 0:
        await db.folders.insert_many(all_folders)
        print(f"✓ Inserted {len(all_folders)} sample folders")
    else:
        print(f"✓ Folders already exist ({existing_folders} records)")
    
    print("\\n✓ Database initialization complete!")
    print("\\nYou can now:")
    print("1. Register users with assigned power stations")
    print("2. Upload documents to folders")
    print("3. View and manage documents")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(init_database())
