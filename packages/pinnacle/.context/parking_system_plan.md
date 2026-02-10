# Parking Management System Plan

## Goal

Create a simple, text-based Parking Management System in C++.

## Core Features

1. **Add Vehicle**: Park a vehicle (Car, Bike, etc.) if slots are available.
2. **Remove Vehicle**: Remove a vehicle by license plate and calculate charges (simulated).
3. **View Status**: Display current parking lot status (occupied slots, vehicle details).
4. **Total Count**: Show total vehicles currently parked.
5. **Menu System**: Simple console loop for user interaction.

## Technical Approach

- **Language**: C++ (C++17 standard preferred for modern features if needed, but C++11 is sufficient).
- **Architecture**:
  - `Vehicle` struct/class: Holds license plate and type.
  - `ParkingLot` class: Manages a collection of vehicles (using `std::vector` or `std::map`).
  - `main`: Handles user input and calls `ParkingLot` methods.
- **Storage**: In-memory for simplicity (data lost on exit).

## Requirements

- Input validation (basic).
- Error handling (e.g., parking full, vehicle not found).
