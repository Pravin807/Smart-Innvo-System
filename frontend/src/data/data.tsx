

 export const users= [
    {
      userId: 'u-12345',
      username: 'Prasad vasant Korade',
      firstname: 'Prasad',
      lastname: 'Korade',
      password: 'Prasad@123', // Always use hashed passwords
      email: 'Prasadk@gmail.com',
      phoneno: '1234567890',
      role: 'Admin',
      userimg: 'Admin.jpg',
      businessname: 'UnKnown',
      businesscode: '123456789678',
      businessimg: 'upcomming.jpg',
      permissions: {
        canViewInventory: true,
        canEditInventory: true,
        canDeleteInventory: true,
        canManageUsers: true,
        canGenerateReports: true,
        canManageSuppliers: true,
        canCreatePurchaseOrders: true,
      },
      assignedWarehouses: ['Warehouse A', 'Warehouse B'],
      lastLogin: '2023-10-15T08:30:00Z',
      createdAt: '2021-05-10T12:00:00Z',
      updatedAt: '2023-09-01T10:00:00Z',
      isActive: true,
      isEmailVerified: true,
      twoFactorAuthEnabled: true,
      address: {
        street: 'Dhore nagar lane 2 old sangvi',
        city: 'Pune',
        state: 'Maharashtra',
        country: 'India',
        zipCode: '411027',
      },
    },
    
  ];
  export interface InventoryItem {
    id: string;
    name: string;
    category: string;
    price: number;
    quantity: number;
    supplier: string;
    reorderThreshold: number;
  }
  
  export const inventoryData: InventoryItem[]=[
    // Staples (20 items)
    { id: 'DM-ST-001', name: 'India Gate Basmati Rice 5kg', category: 'Staples', price: 599, quantity: 42, supplier: 'KRBL Ltd', reorderThreshold: 30 },
    { id: 'DM-ST-002', name: 'Aashirvaad Atta 10kg', category: 'Staples', price: 425, quantity: 35, supplier: 'ITC Ltd', reorderThreshold: 25 },
    { id: 'DM-ST-003', name: 'Fortune Sunflower Oil 5L', category: 'Staples', price: 899, quantity: 28, supplier: 'Adani Wilmar', reorderThreshold: 20 },
    { id: 'DM-ST-004', name: 'Tata Sampann Toor Dal 1kg', category: 'Staples', price: 145, quantity: 67, supplier: 'Tata Consumer', reorderThreshold: 40 },
    { id: 'DM-ST-005', name: 'Safal Chana Dal 500g', category: 'Staples', price: 65, quantity: 89, supplier: 'Safal', reorderThreshold: 50 },
    { id: 'DM-ST-006', name: 'Double Horse Urad Dal 1kg', category: 'Staples', price: 135, quantity: 32, supplier: 'Double Horse', reorderThreshold: 30 },
    { id: 'DM-ST-007', name: 'Tata Rock Salt 1kg', category: 'Staples', price: 45, quantity: 120, supplier: 'Tata Consumer', reorderThreshold: 50 },
    { id: 'DM-ST-008', name: 'Everest Garam Masala 100g', category: 'Staples', price: 85, quantity: 75, supplier: 'Everest Spices', reorderThreshold: 40 },
    { id: 'DM-ST-009', name: 'Catch Turmeric Powder 200g', category: 'Staples', price: 55, quantity: 93, supplier: 'Catch Foods', reorderThreshold: 50 },
    { id: 'DM-ST-010', name: 'Nature s Basket Organic Jaggery 500g', category: 'Staples', price: 125, quantity: 28, supplier: 'Natures Basket', reorderThreshold: 20 },
    { id: 'DM-SN-011', name: 'Lays Classic Potato Chips 150g', category: 'Snacks', price: 50, quantity: 150, supplier: 'PepsiCo', reorderThreshold: 75 },
    { id: 'DM-SN-012', name: 'Kurkure Masala Munch 140g', category: 'Snacks', price: 45, quantity: 89, supplier: 'PepsiCo', reorderThreshold: 50 },
    { id: 'DM-SN-013', name: 'Britannia Marie Gold Biscuit 500g', category: 'Snacks', price: 65, quantity: 120, supplier: 'Britannia', reorderThreshold: 60 },
    { id: 'DM-SN-014', name: 'Parle-G Glucose Biscuits 1kg', category: 'Snacks', price: 110, quantity: 65, supplier: 'Parle', reorderThreshold: 40 },
    { id: 'DM-SN-015', name: 'Cadbury Dairy Milk Silk 150g', category: 'Snacks', price: 175, quantity: 95, supplier: 'Mondelez', reorderThreshold: 50 },
    { id: 'DM-SN-016', name: 'Haldiram\'s Aloo Bhujia 400g', category: 'Snacks', price: 135, quantity: 42, supplier: 'Haldiram\'s', reorderThreshold: 30 },
    { id: 'DM-SN-017', name: 'Bikano Namkeen Mix 200g', category: 'Snacks', price: 45, quantity: 78, supplier: 'Bikano', reorderThreshold: 40 },
    { id: 'DM-SN-018', name: 'MTR Bajra Ragi Chips 150g', category: 'Snacks', price: 55, quantity: 35, supplier: 'MTR', reorderThreshold: 25 },
    { id: 'DM-SN-019', name: 'Nestlé KitKat 4 Finger 45g', category: 'Snacks', price: 25, quantity: 200, supplier: 'Nestlé', reorderThreshold: 100 },
    { id: 'DM-SN-020', name: 'Bingo Mad Angles 70g', category: 'Snacks', price: 20, quantity: 165, supplier: 'ITC Ltd', reorderThreshold: 80 },
  
    // Beverages (20 items)
    { id: 'DM-BV-021', name: 'Red Label Tea 500g', category: 'Beverages', price: 225, quantity: 58, supplier: 'HUL', reorderThreshold: 30 },
    { id: 'DM-BV-022', name: 'Nescafé Classic Coffee 100g', category: 'Beverages', price: 325, quantity: 42, supplier: 'Nestlé', reorderThreshold: 25 },
    { id: 'DM-BV-023', name: 'Tata Tea Gold 1kg', category: 'Beverages', price: 399, quantity: 35, supplier: 'Tata Consumer', reorderThreshold: 20 },
    { id: 'DM-BV-024', name: 'Real Fruit Juice 1L (Mango)', category: 'Beverages', price: 145, quantity: 28, supplier: 'Dabur', reorderThreshold: 20 },
    { id: 'DM-BV-025', name: 'Coca-Cola 2L Bottle', category: 'Beverages', price: 95, quantity: 89, supplier: 'Coca-Cola', reorderThreshold: 50 },
    { id: 'DM-BV-026', name: 'Paper Boat Aamras 1L', category: 'Beverages', price: 165, quantity: 32, supplier: 'Hector Beverages', reorderThreshold: 25 },
    { id: 'DM-BV-027', name: 'Tropicana Orange Juice 1L', category: 'Beverages', price: 185, quantity: 45, supplier: 'PepsiCo', reorderThreshold: 30 },
    { id: 'DM-BV-028', name: 'Bru Instant Coffee 200g', category: 'Beverages', price: 245, quantity: 28, supplier: 'HUL', reorderThreshold: 20 },
    { id: 'DM-BV-029', name: 'Tata Copper+ Water 20L Jar', category: 'Beverages', price: 80, quantity: 15, supplier: 'Tata Consumer', reorderThreshold: 10 },
    { id: 'DM-BV-030', name: 'Bisleri Mineral Water 1L', category: 'Beverages', price: 20, quantity: 300, supplier: 'Bisleri', reorderThreshold: 150 },
  
    // Personal Care (25 items)
    { id: 'DM-PC-031', name: 'Dettol Antiseptic Liquid 500ml', category: 'Personal Care', price: 85, quantity: 68, supplier: 'Reckitt', reorderThreshold: 30 },
    { id: 'DM-PC-032', name: 'Dove Hairfall Solution Shampoo 400ml', category: 'Personal Care', price: 265, quantity: 42, supplier: 'HUL', reorderThreshold: 25 },
    { id: 'DM-PC-033', name: 'Colgate Strong Teeth Toothpaste 200g', category: 'Personal Care', price: 115, quantity: 89, supplier: 'Colgate', reorderThreshold: 50 },
    { id: 'DM-PC-034', name: 'Gillette Guard Razor 4pcs', category: 'Personal Care', price: 199, quantity: 35, supplier: 'P&G', reorderThreshold: 20 },
    { id: 'DM-PC-035', name: 'Sirona Feminine Hygiene Combo', category: 'Personal Care', price: 345, quantity: 18, supplier: 'Sirona', reorderThreshold: 15 },
    { id: 'DM-PC-036', name: 'Himalaya Face Wash 100ml', category: 'Personal Care', price: 125, quantity: 52, supplier: 'Himalaya', reorderThreshold: 30 },
    { id: 'DM-PC-037', name: 'Vaseline Body Lotion 400ml', category: 'Personal Care', price: 225, quantity: 28, supplier: 'HUL', reorderThreshold: 20 },
    { id: 'DM-PC-038', name: 'Mamaearth Onion Shampoo 400ml', category: 'Personal Care', price: 375, quantity: 32, supplier: 'Mamaearth', reorderThreshold: 25 },
    { id: 'DM-PC-039', name: 'Nivea Men Deodorant 150ml', category: 'Personal Care', price: 265, quantity: 45, supplier: 'Nivea', reorderThreshold: 30 },
    { id: 'DM-PC-040', name: 'Veet Wax Strips 20pcs', category: 'Personal Care', price: 285, quantity: 22, supplier: 'Reckitt', reorderThreshold: 15 },
  
    // Household (25 items)
    { id: 'DM-HH-041', name: 'Surf Excel Matic Liquid 2L', category: 'Household', price: 665, quantity: 38, supplier: 'HUL', reorderThreshold: 20 },
    { id: 'DM-HH-042', name: 'Lizol Floor Cleaner 5L', category: 'Household', price: 499, quantity: 25, supplier: 'Reckitt', reorderThreshold: 15 },
    { id: 'DM-HH-043', name: 'Vim Dishwash Bar 750g', category: 'Household', price: 45, quantity: 95, supplier: 'HUL', reorderThreshold: 50 },
    { id: 'DM-HH-044', name: 'Hit Cockroach Killer Spray 600ml', category: 'Household', price: 185, quantity: 32, supplier: 'Godrej', reorderThreshold: 20 },
    { id: 'DM-HH-045', name: 'Scotch Brite Scrub Pad 3pcs', category: 'Household', price: 65, quantity: 68, supplier: '3M', reorderThreshold: 30 },
    { id: 'DM-HH-046', name: 'Milton Thermosteel Flask 1L', category: 'Household', price: 899, quantity: 12, supplier: 'Milton', reorderThreshold: 10 },
    { id: 'DM-HH-047', name: 'Tupperware Lunch Box Set', category: 'Household', price: 650, quantity: 8, supplier: 'Tupperware', reorderThreshold: 5 },
    { id: 'DM-HH-048', name: 'All Out Mosquito Repellent', category: 'Household', price: 145, quantity: 45, supplier: 'Karachi', reorderThreshold: 25 },
    { id: 'DM-HH-049', name: 'Harpic Toilet Cleaner 1L', category: 'Household', price: 85, quantity: 52, supplier: 'Reckitt', reorderThreshold: 30 },
    { id: 'DM-HH-050', name: 'Cello Plastic Dinner Set 24pcs', category: 'Household', price: 399, quantity: 18, supplier: 'Cello', reorderThreshold: 15 },
  
    // Dairy (20 items)
    { id: 'DM-DR-051', name: 'Amul Taaza Milk 1L', category: 'Dairy', price: 66, quantity: 200, supplier: 'Amul', reorderThreshold: 100 },
    { id: 'DM-DR-052', name: 'Mother Dairy Curd 500g', category: 'Dairy', price: 45, quantity: 150, supplier: 'Mother Dairy', reorderThreshold: 75 },
    { id: 'DM-DR-053', name: 'Britannia Cheese Slice 200g', category: 'Dairy', price: 125, quantity: 65, supplier: 'Britannia', reorderThreshold: 40 },
    { id: 'DM-DR-054', name: 'Nandini Ghee 1L', category: 'Dairy', price: 525, quantity: 28, supplier: 'Nandini', reorderThreshold: 20 },
    { id: 'DM-DR-055', name: 'Epigamia Greek Yogurt 150g', category: 'Dairy', price: 75, quantity: 85, supplier: 'Epigamia', reorderThreshold: 50 },
    { id: 'DM-DR-056', name: 'Go Cheese Spread 200g', category: 'Dairy', price: 145, quantity: 42, supplier: 'Go Cheese', reorderThreshold: 30 },
    { id: 'DM-DR-057', name: 'Amul Butter 500g', category: 'Dairy', price: 245, quantity: 38, supplier: 'Amul', reorderThreshold: 25 },
    { id: 'DM-DR-058', name: 'Milky Mist Paneer 200g', category: 'Dairy', price: 85, quantity: 52, supplier: 'Milky Mist', reorderThreshold: 40 },
    { id: 'DM-DR-059', name: 'Nestlé a+ Toned Milk 1L', category: 'Dairy', price: 68, quantity: 95, supplier: 'Nestlé', reorderThreshold: 50 },
    { id: 'DM-DR-060', name: 'Heritage Flavored Milk 200ml', category: 'Dairy', price: 25, quantity: 180, supplier: 'Heritage', reorderThreshold: 100 },
  
    // Frozen Foods (15 items)
    { id: 'DM-FF-061', name: 'McCain French Fries 500g', category: 'Frozen Foods', price: 165, quantity: 35, supplier: 'McCain', reorderThreshold: 20 },
    { id: 'DM-FF-062', name: 'Sumeru Veg Nuggets 250g', category: 'Frozen Foods', price: 145, quantity: 28, supplier: 'Sumeru', reorderThreshold: 15 },
    { id: 'DM-FF-063', name: 'Yummiez Chicken Seekh Kabab 300g', category: 'Frozen Foods', price: 245, quantity: 18, supplier: 'Yummiez', reorderThreshold: 10 },
    { id: 'DM-FF-064', name: 'Al Kabeer Chicken Sausage 400g', category: 'Frozen Foods', price: 185, quantity: 22, supplier: 'Al Kabeer', reorderThreshold: 15 },
    { id: 'DM-FF-065', name: 'iD Fresh Ready-to-Cook Paratha 6pcs', category: 'Frozen Foods', price: 125, quantity: 45, supplier: 'iD Fresh', reorderThreshold: 30 },
    { id: 'DM-FF-066', name: 'Tyson Chicken Wings 500g', category: 'Frozen Foods', price: 365, quantity: 12, supplier: 'Tyson Foods', reorderThreshold: 10 },
    { id: 'DM-FF-067', name: 'Hakka Noodles 250g', category: 'Frozen Foods', price: 65, quantity: 68, supplier: 'Hakka', reorderThreshold: 40 },
    { id: 'DM-FF-068', name: 'Savourlite Veg Burger Patty 4pcs', category: 'Frozen Foods', price: 145, quantity: 25, supplier: 'Savourlite', reorderThreshold: 15 },
    { id: 'DM-FF-069', name: 'Godrej Yummiez Fish Fingers 200g', category: 'Frozen Foods', price: 165, quantity: 18, supplier: 'Godrej', reorderThreshold: 10 },
    { id: 'DM-FF-070', name: 'Mother Dairy Vanilla Ice Cream 1L', category: 'Frozen Foods', price: 185, quantity: 32, supplier: 'Mother Dairy', reorderThreshold: 20 },
  
    // Baby Care (15 items)
    { id: 'DM-BC-071', name: 'Pampers Premium Care Diapers L Size', category: 'Baby Care', price: 899, quantity: 22, supplier: 'P&G', reorderThreshold: 15 },
    { id: 'DM-BC-072', name: 'Johnson\'s Baby Shampoo 500ml', category: 'Baby Care', price: 225, quantity: 35, supplier: 'Johnson & Johnson', reorderThreshold: 20 },
    { id: 'DM-BC-073', name: 'MamyPoko Pants XL 36pcs', category: 'Baby Care', price: 765, quantity: 18, supplier: 'MamyPoko', reorderThreshold: 10 },
    { id: 'DM-BC-074', name: 'Nestlé Cerelac Wheat 300g', category: 'Baby Care', price: 285, quantity: 28, supplier: 'Nestlé', reorderThreshold: 15 },
    { id: 'DM-BC-075', name: 'Chicco Baby Wipes 80pcs', category: 'Baby Care', price: 165, quantity: 42, supplier: 'Chicco', reorderThreshold: 25 },
    { id: 'DM-BC-076', name: 'Himalaya Baby Lotion 200ml', category: 'Baby Care', price: 145, quantity: 35, supplier: 'Himalaya', reorderThreshold: 20 },
    { id: 'DM-BC-077', name: 'Farlin Feeding Bottle 250ml', category: 'Baby Care', price: 185, quantity: 15, supplier: 'Farlin', reorderThreshold: 10 },
    { id: 'DM-BC-078', name: 'Babyhug Walker 3-in-1', category: 'Baby Care', price: 1499, quantity: 8, supplier: 'Babyhug', reorderThreshold: 5 },
    { id: 'DM-BC-079', name: 'Doodle Baby Bodysuit Pack 3pcs', category: 'Baby Care', price: 399, quantity: 25, supplier: 'Doodle', reorderThreshold: 15 },
    { id: 'DM-BC-080', name: 'Mee Mee Silicone Pacifier', category: 'Baby Care', price: 165, quantity: 32, supplier: 'Mee Mee', reorderThreshold: 20 },
  
    // Pet Care (10 items)
    { id: 'DM-PT-081', name: 'Pedigree Adult Dog Food 3kg', category: 'Pet Care', price: 545, quantity: 25, supplier: 'Mars Petcare', reorderThreshold: 15 },
    { id: 'DM-PT-082', name: 'Whiskas Kitten Food 1.2kg', category: 'Pet Care', price: 365, quantity: 18, supplier: 'Mars Petcare', reorderThreshold: 10 },
    { id: 'DM-PT-083', name: 'Drools Chicken Jerky Treats 150g', category: 'Pet Care', price: 145, quantity: 35, supplier: 'Drools', reorderThreshold: 20 },
    { id: 'DM-PT-084', name: 'SmartHeart Dog Shampoo 200ml', category: 'Pet Care', price: 165, quantity: 22, supplier: 'SmartHeart', reorderThreshold: 15 },
    { id: 'DM-PT-085', name: 'Catit Design Senses Play Circuit', category: 'Pet Care', price: 1245, quantity: 5, supplier: 'Catit', reorderThreshold: 3 },
    { id: 'DM-PT-086', name: 'Royal Canin Persian Cat Food 2kg', category: 'Pet Care', price: 985, quantity: 8, supplier: 'Royal Canin', reorderThreshold: 5 },
    { id: 'DM-PT-087', name: 'Trixie Leash & Collar Set', category: 'Pet Care', price: 445, quantity: 12, supplier: 'Trixie', reorderThreshold: 8 },
    { id: 'DM-PT-088', name: 'Beco Pets Recycled Bowl', category: 'Pet Care', price: 325, quantity: 15, supplier: 'Beco Pets', reorderThreshold: 10 },
    { id: 'DM-PT-089', name: 'PetSure Flea & Tick Collar', category: 'Pet Care', price: 185, quantity: 28, supplier: 'PetSure', reorderThreshold: 15 },
    { id: 'DM-PT-090', name: 'Arm & Hammer Cat Litter 4kg', category: 'Pet Care', price: 665, quantity: 10, supplier: 'Arm & Hammer', reorderThreshold: 7 },
  
    // Stationery (15 items)
    { id: 'DM-ST-091', name: 'Classmate Notebook 240pgs', category: 'Stationery', price: 85, quantity: 65, supplier: 'ITC Ltd', reorderThreshold: 40 },
    { id: 'DM-ST-092', name: 'Reynolds Trimax Pen 3pcs', category: 'Stationery', price: 225, quantity: 42, supplier: 'Reynolds', reorderThreshold: 25 },
    { id: 'DM-ST-093', name: 'Camlin Kokuyo Whiteboard Marker Set', category: 'Stationery', price: 145, quantity: 28, supplier: 'Camlin', reorderThreshold: 15 },
    { id: 'DM-ST-094', name: 'Faber-Castell Colour Pencils 24pcs', category: 'Stationery', price: 325, quantity: 18, supplier: 'Faber-Castell', reorderThreshold: 10 },
    { id: 'DM-ST-095', name: 'Doms Oil Pastels 12 Shade', category: 'Stationery', price: 145, quantity: 35, supplier: 'Doms', reorderThreshold: 20 },
    { id: 'DM-ST-096', name: 'Staedtler Geometry Box', category: 'Stationery', price: 245, quantity: 22, supplier: 'Staedtler', reorderThreshold: 15 },
    { id: 'DM-ST-097', name: '3M Post-it Notes 4packs', category: 'Stationery', price: 185, quantity: 32, supplier: '3M', reorderThreshold: 20 },
    { id: 'DM-ST-098', name: 'Maped Black Warrior Pencil 10pcs', category: 'Stationery', price: 65, quantity: 75, supplier: 'Maped', reorderThreshold: 40 },
    { id: 'DM-ST-099', name: 'Classic White Chart Paper A3', category: 'Stationery', price: 45, quantity: 55, supplier: 'Classic', reorderThreshold: 30 },
    { id: 'DM-ST-100', name: 'Linc Pentonic Ball Pen 5pcs', category: 'Stationery', price: 85, quantity: 48, supplier: 'Linc', reorderThreshold: 25 },
  
    // Add 50 more items following same pattern...
    { id: 'DM-EL-101', name: 'Havells Fan 48" Ceiling Fan', category: 'Electronics', price: 2245, quantity: 12, supplier: 'Havells', reorderThreshold: 8 },
    { id: 'DM-EL-102', name: 'Bajaj Iron Dry 1100W', category: 'Electronics', price: 899, quantity: 15, supplier: 'Bajaj', reorderThreshold: 10 },
    { id: 'DM-EL-103', name: 'Philips LED Bulb 9W', category: 'Electronics', price: 145, quantity: 85, supplier: 'Philips', reorderThreshold: 50 },
    { id: 'DM-EL-104', name: 'Usha Table Fan 16"', category: 'Electronics', price: 1345, quantity: 8, supplier: 'Usha', reorderThreshold: 5 },
    { id: 'DM-EL-105', name: 'Eveready Ultra LED Torch', category: 'Electronics', price: 245, quantity: 35, supplier: 'Eveready', reorderThreshold: 20 },
    
    // Continue adding items until 150...
  ];


  