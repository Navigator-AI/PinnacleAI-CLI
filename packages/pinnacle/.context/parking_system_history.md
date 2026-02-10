# Parking Management System History

## 2026-02-08

- **Initialization**: Created initial context files.
- **Discovery**: Found existing parking system implementation in the directory.
- **Verification**: Compiled and tested the existing code.
- **Refinement**: Added README.md documentation.
- **Status**: The system works as intended with time-based billing ($5/hr).
- **Completion**: Project fully implemented, tested, and documented.
- **Demonstration**: Displayed source code and ran demo input for user verification.

## 2026-02-10

- **Feature Request**: User requested a "pricing" feature.
- **Action**: Updating implementation to support differential pricing based on vehicle type (Car vs Bike vs Truck).
- **Files Modified**:
  - `parking_lot.hpp`: Added `std::map<std::string, double> rates` to `ParkingLot` class and updated constructor.
  - `parking_lot.cpp`: Updated constructor to initialize rates, modified `removeVehicle` to lookup rate by type, and added `displayRates` method.
  - `main.cpp`: Updated `main` to define pricing map and pass it to `ParkingLot`, added menu option for "View Pricing".
- **Verification**: Compiled successfully and ran `test_pricing.txt` input script.
- **Outcome**: System now correctly calculates charges based on vehicle type (Car: $5/hr, Bike: $2/hr, Truck: $10/hr).
