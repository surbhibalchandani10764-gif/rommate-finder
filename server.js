const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");
const app = express();
const port = 3019;
const multer = require("multer");
const fs = require("fs");

// Middleware
// Add this ABOVE your routes
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(cors());
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const corsOptions = {
  origin: ["http://127.0.0.1:5500", "http://localhost:5500"], // ✅ ALLOW FRONTEND ORIGIN
  methods: ["GET", "POST", "PUT", "PATCH"],
  credentials: true,
};
app.use(cors(corsOptions));

// Ensure "uploads" directory exists
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Multer storage setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

function normalizeValue(value) {
  return typeof value === "string" ? value.trim() : "";
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildIdentifierQuery(identifier, includeEmail = false) {
  const normalizedIdentifier = normalizeValue(identifier);
  const exactMatch = new RegExp(`^${escapeRegex(normalizedIdentifier)}$`, "i");

  if (includeEmail) {
    return {
      $or: [{ username: exactMatch }, { email: exactMatch }],
    };
  }

  return { username: exactMatch };
}

// Serve static files
app.use(express.static(__dirname));
app.use(express.static(path.join(__dirname, 'public')));


// MongoDB Atlas connection
const atlasConnectionString =
  "mongodb://localhost:27017/";
mongoose
  .connect(atlasConnectionString, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB compass connected successfully"))
  .catch((err) => console.error("❌ MongoDB connection failed:", err));

// Broker Schema & Model

// Routes
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "frontpage.html"));
});

app.get("/indexx.html", (req, res) => {
  // Look in the main folder instead
  res.sendFile(path.join(__dirname, "indexx.html"));
});
// --- ADD THIS SECTION ---
app.get("/login.html", (req, res) => {
  res.sendFile(path.join(__dirname, "login.html"));
});

app.get("/style.css", (req, res) => {
  res.sendFile(path.join(__dirname, "style.css"));
});

app.get("/script.js", (req, res) => {
  res.sendFile(path.join(__dirname,"script.js"));
});
// ------------------------


// Route for the Role Selection Page
// --- 1. The Role Page and its Helper Files ---
app.get("/role.html", (req, res) => {
    res.sendFile(path.join(__dirname, "role.html"));
});

app.get("/role.css", (req, res) => {
    res.sendFile(path.join(__dirname, "role.css"));
});

app.get("/role.js", (req, res) => {
    res.sendFile(path.join(__dirname, "role.js"));
});

// --- 2. The Pages you are redirecting to ---
app.get("/register.html", (req, res) => {
    res.sendFile(path.join(__dirname, "register.html"));
});

app.get("/broker.html", (req, res) => {
    res.sendFile(path.join(__dirname, "broker.html"));
});

app.get("/mess.html", (req, res) => {
    res.sendFile(path.join(__dirname, "mess.html"));
});
// Route for Student Registration
app.get("/register.html", (req, res) => {
    res.sendFile(path.join(__dirname, "register.html"));
});

// Route for Broker Registration
app.get("/broker.html", (req, res) => {
    res.sendFile(path.join(__dirname, "broker.html"));
});

// Route for Mess Owner Registration
app.get("/mess.html", (req, res) => {
    res.sendFile(path.join(__dirname, "mess.html"));
});



// User Schema & Model (Student)
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  mobile: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  place: { type: String, required: true },
});
const User = mongoose.model("student", userSchema);

//broker schema
const brokerSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  email: { type: String, required: true },
  mobile: { type: String, required: true },
  BrokerLicense: { type: String, required: true },
  properttype: { type: String, required: true },
  location: { type: String, required: true },
});
const Register = mongoose.model("brokerregistration", brokerSchema);

//broker
const messSchema = new mongoose.Schema({
  messName: { type: String, required: true, unique: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  mobile: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  place: { type: String, required: true },
});
const MESS = mongoose.model("Messregistration", messSchema);

// Student Registration
app.post("/register", async (req, res) => {
  try {
    const username = normalizeValue(req.body.username);
    const password = normalizeValue(req.body.password);
    const mobile = normalizeValue(req.body.mobile);
    const email = normalizeValue(req.body.email).toLowerCase();
    const place = normalizeValue(req.body.place);

    if (!username || !password || !mobile || !email || !place) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const existingUser = await User.findOne({
      $or: [
        { username: new RegExp(`^${escapeRegex(username)}$`, "i") },
        { email: new RegExp(`^${escapeRegex(email)}$`, "i") },
      ],
    });
    if (existingUser) {
      return res.status(400).json({ error: "Username or email already exists" });
    }

    const newUser = new User({ username, password, mobile, email, place });
    await newUser.save();

    console.log("✅ User registered:", username);

    res.json({ message: "Registration successful", redirect: "login.html" });
  } catch (error) {
    console.error("❌ Server error during registration:", error);
    res.status(500).json({ error: error.message });
  }
});



// Broker Registration
app.post("/brokerx", async (req, res) => {
  console.log("Received request body:", req.body);

  if (!req.body || Object.keys(req.body).length === 0) {
    return res
      .status(400)
      .json({
        error: "Request body is empty. Check if JSON middleware is enabled.",
      });
  }

  try {
    const username = normalizeValue(req.body.username);
    const password = normalizeValue(req.body.password);
    const email = normalizeValue(req.body.email).toLowerCase();
    const mobile = normalizeValue(req.body.mobile);
    const BrokerLicense = normalizeValue(req.body.BrokerLicense);
    const properttype = normalizeValue(req.body.properttype);
    const location = normalizeValue(req.body.location);
    const existingBroker = await Register.findOne({
      $or: [
        { username: new RegExp(`^${escapeRegex(username)}$`, "i") },
        { email: new RegExp(`^${escapeRegex(email)}$`, "i") },
      ],
    });

    if (existingBroker) {
      return res.status(400).json({ error: "Username or email already exists" });
    }

    const newBroker = new Register({
      username,
      password,
      email,
      mobile,
      BrokerLicense,
      properttype,
      location,
    });
    await newBroker.save();

    res
      .status(201)
      .json({
        message: "Broker registered successfully",
        redirect: "login.html",
      });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

//mess registration
app.post("/mess", async (req, res) => {
  try {
    const messName = normalizeValue(req.body.messName || req.body.username);
    const password = normalizeValue(req.body.password);
    const mobile = normalizeValue(req.body.mobile);
    const email = normalizeValue(req.body.email).toLowerCase();
    const place = normalizeValue(req.body.place);

    if (!messName || !password || !mobile || !email || !place) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const existingUser = await MESS.findOne({
      $or: [
        { messName: new RegExp(`^${escapeRegex(messName)}$`, "i") },
        { username: new RegExp(`^${escapeRegex(messName)}$`, "i") },
        { email: new RegExp(`^${escapeRegex(email)}$`, "i") },
      ],
    });
    if (existingUser) {
      return res.status(409).json({ error: "Mess name or email already exists" });
    }

    const newUser = new MESS({
      messName,
      username: messName,
      password,
      mobile,
      email,
      place,
    });
    await newUser.save();
    console.log("✅ User registered:", messName);
    // console.log("Received registration request:", req.body);

    res.json({ message: "Registration successful", redirect: "login.html" });
  } catch (error) {
    console.error("❌ Server error during registration:", error);

    if (error && error.code === 11000) {
      const duplicateField = Object.keys(error.keyPattern || {})[0];
      const fieldName =
        duplicateField === "username" || duplicateField === "messName"
          ? "Mess name"
          : "Email";
      return res.status(409).json({ error: `${fieldName} already exists` });
    }

    res.status(500).json({ error: error.message });
  }
});

// Login Route
app.post("/login", async (req, res) => {
  try {
    const username = normalizeValue(req.body.username);
    const password = normalizeValue(req.body.password);
    let user;

    if (!username || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Username and password are required" });
    }

    // Check in Student Database
    user = await User.findOne(buildIdentifierQuery(username, true));
    if (user && user.password === password) {
      return res
        .status(200)
        .json({
          success: true,
          role: "student",
          redirect: "indexx.html",
          userId: user._id,
          username: user.username,
        });
    }

    // Check in Broker Database
    user = await Register.findOne(buildIdentifierQuery(username, true));
    if (user && user.password === password) {
      return res
        .status(200)
        .json({
          success: true,
          role: "broker",
          redirect: "propertyFilter.html",
        });
    }

    const messExactMatch = new RegExp(`^${escapeRegex(username)}$`, "i");
    user = await MESS.findOne({
      $or: [
        { messName: messExactMatch },
        { username: messExactMatch },
        { email: messExactMatch },
      ],
    });
    if (user && user.password === password) {
      return res
        .status(200)
        .json({
          success: true,
          role: "messowner",
          redirect: "messupdate.html",
        });
    }

    console.log("Login failed for identifier:", username);

    return res
      .status(401)
      .json({ success: false, message: "Invalid username or password" });
  } catch (error) {
    console.error("❌ Login Error:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error. Try again later." });
  }
});

// Roommate Schema & Model
const roommateSchema = new mongoose.Schema({
  name: String,
  gender: String,
  hobby: String,
  course: String,
  food: String,
  bhk: String,
  type: String,
  note: String,
  photo: String,
  user_id:String
});
const Roommate = mongoose.model("Roommate", roommateSchema);

// Roommate Form Submission
// app.post("/submit", async (req, res) => {
//     try {
//         const { name, gender, hobby, course, food, bhk, type, note } = req.body;
//         const newUser = new Roommate({ name, gender, hobby, course, food, bhk, type, note });
//         await newUser.save();
//         console.log("✅ User registered:", name);

//         res.json({ message: "Registration successful" , redirect: "roommateFilter.html"});
//     } catch (error) {
//         console.error("❌ Error registering user:", error);
//         res.status(500).json({ error: "Server error" });
//     }
// });


// Modified /submit route to update existing document
app.post("/submit", upload.single("photo"), async (req, res) => {
  try {
    console.log(req.body);
    const { name, gender, hobby, course, food, bhk, type, note, user_id } = req.body;
    const photo = req.file ? req.file.filename : "";

    if (!user_id) {
      return res.status(400).json({ error: "User id is required" });
    }

    const updateData = {
      user_id,
      name,
      gender,
      hobby,
      course,
      food,
      bhk,
      type,
      note,
    };

    if (photo) {
      updateData.photo = photo;
    }

    const savedProfile = await Roommate.findOneAndUpdate(
      { user_id },
      updateData,
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    console.log("Roommate profile saved for user:", user_id);

    res.json({
      message: "Roommate profile saved successfully",
      data: savedProfile,
    });
  } catch (error) {
    console.error("Error processing request:", error);
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/getUser", async (req, res) => {
  try {
      const { name, userId } = req.query;

      if (!name && !userId) {
          return res.status(400).json({ error: "Name or userId is required" });
      }

      const user = userId
          ? await Roommate.findOne({ user_id: userId })
          : await Roommate.findOne({ name });

      if (!user) {
          return res.status(404).json({ error: "User not found" });
      }

      res.json({ message: "User found", data: user });

  } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ error: "Server error" });
  }
});
app.get("/roommates", async (req, res) => {
  try {
    const roommates = await Roommate.find().lean();
    const userIds = roommates
      .map((roommate) => roommate.user_id)
      .filter(Boolean);

    const users = await User.find(
      { _id: { $in: userIds } },
      { email: 1, mobile: 1 }
    ).lean();

    const userMap = new Map(
      users.map((user) => [String(user._id), user])
    );

    const roommatesWithContact = roommates.map((roommate) => {
      const linkedUser = userMap.get(String(roommate.user_id)) || {};

      return {
        ...roommate,
        email: linkedUser.email || "",
        mobile: linkedUser.mobile || "",
      };
    });

    res.json(roommatesWithContact);
  } catch (error) {
    console.error("Error fetching roommates:", error);
    res.status(500).json({ error: "Server error" });
  }
});



// Update Roommate
app.put("/roommates/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = req.body;

    const result = await Roommate.findByIdAndUpdate(id, updatedData, {
      new: true,
    });

    if (!result) return res.status(404).send({ message: "Roommate not found" });

    res.json(result);
  } catch (error) {
    console.error("Error updating roommate:", error);
    res.status(500).send({ message: "Error updating roommate", error });
  }
});

// Property Schema & Model
const PropertySchema = new mongoose.Schema({
  brokerlis: { type: String, required: true }, // ✅ Broker License
  propertyName: { type: String, required: true },
  location: { type: String, required: true },
  price: { type: Number, required: true },
  propertyType: { type: String, required: true },
  bhk: { type: Number, default: null },
  beds: { type: Number, default: null },
  rooms: { type: Number, default: null },
  availability: { type: String, required: true },
  gender: { type: String, required: true },
  services: { type: [String], default: [] }, // ✅ Store Services as an array
  image: { type: String, required: true },
});

const Property = mongoose.model("property", PropertySchema);
// Add Property
app.post("/propertyf", upload.single("image"), async (req, res) => {
  try {
    console.log("Received request:", req.body);
    console.log("Uploaded file:", req.file);

    if (!req.file) {
      return res.status(400).json({ error: "Image is required" });
    }

    // Extract values from the request body
    const {
      brokerlis,
      propertyName,
      location,
      price,
      type,
      propertyType,
      bhk,
      beds,
      rooms,
      availability,
      gender,
      services,
    } = req.body;

    // Ensure `services` is stored as an array if multiple checkboxes are selected
    const servicesArray = Array.isArray(services) ? services : [services];

    console.log("Received request body:", req.body);

    // Create a new property object
    const newProperty = new Property({
      brokerlis, // ✅ Save broker license
      propertyName,
      location,
      price: Number(price),
      propertyType: type,
      bhk: propertyType === "Flat" ? Number(bhk) || null : null,
      beds: propertyType === "PG" ? Number(beds) || null : null,
      rooms: propertyType === "PG" ? Number(rooms) || null : null,
      availability,
      gender,
      services: servicesArray, // ✅ Save services as an array
      image: req.file.filename,
    });

    await newProperty.save();
    res.json({ message: "Property added successfully!" });
  } catch (error) {
    console.error("❌ Internal Server Error:", error);
    res.status(500).json({ error: "Server error", details: error.message });
  }
});

// Get All Properties
app.get("/get-properties", async (req, res) => {
  try {
    const properties = await Property.find().lean();
    const brokerLicenses = [...new Set(properties.map((property) => property.brokerlis).filter(Boolean))];
    const brokers = await Register.find(
      { BrokerLicense: { $in: brokerLicenses } },
      { BrokerLicense: 1, username: 1, email: 1, mobile: 1, _id: 0 }
    ).lean();

    const brokerByLicense = new Map(
      brokers.map((broker) => [broker.BrokerLicense, broker])
    );

    const propertiesWithBroker = properties.map((property) => ({
      ...property,
      broker: brokerByLicense.get(property.brokerlis) || null,
    }));

    res.json(propertiesWithBroker);
  } catch (error) {
    console.error("Error fetching properties:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// Update Property
app.put("/update-property/:id", async (req, res) => {
  try {
    const { id } = req.params;
    let updatedData = req.body;

    Object.keys(updatedData).forEach((key) => {
      if (updatedData[key] === "" || updatedData[key] === null) {
        delete updatedData[key];
      }
    });

    console.log("Updating property with:", updatedData);

    const updatedProperty = await Property.findByIdAndUpdate(id, updatedData, {
      new: true,
    });

    if (!updatedProperty) {
      return res.status(404).json({ message: "Property not found" });
    }

    res.json({ message: "Property updated successfully!", updatedProperty });
  } catch (error) {
    console.error("Error updating property:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});
app.get("/get-properties/:brokerlis", async (req, res) => {
  try {
    const { brokerlis } = req.params; // Get broker license from URL
    const properties = await Property.find({ brokerlis: brokerlis });

    if (properties.length === 0) {
      return res
        .status(404)
        .json({ message: "No properties found for this broker license" });
    }

    res.json(properties);
  } catch (error) {
    console.error("Error fetching properties:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// ✅ Define Schema (Renamed to MessProfileSchema)
const MessProfileSchema = new mongoose.Schema({
  mess_name: String,
  contact_number: String,
  mess_time_menu: String,
  mess_address: String,
  mess_type: String,
  monthly_cost: Number,
  additional_note: String,
});

const MessProfile = mongoose.model("MessProfile", MessProfileSchema);

// ✅ API Endpoint to Save Mess Data
app.post("/register-mess", async (req, res) => {
  try {
    const {
      mess_name,
      contact_number,
      mess_time_menu,
      mess_address,
      mess_type,
      monthly_cost,
      additional_note,
    } = req.body;

    // ✅ Check if all required fields are provided
    if (
      !mess_name ||
      !contact_number ||
      !mess_time_menu ||
      !mess_address ||
      !mess_type ||
      !monthly_cost
    ) {
      return res
        .status(400)
        .json({ error: "All fields are required except additional note" });
    }

    // ✅ Check if mess already exists (Optional: Can be based on name or contact number)
    const existingMess = await MessProfile.findOne({ mess_name });
    if (existingMess) {
      return res
        .status(400)
        .json({ error: "Mess with this name already exists" });
    }

    // ✅ Save new mess profile
    const newMess = new MessProfile({
      mess_name,
      contact_number,
      mess_time_menu,
      mess_address,
      mess_type,
      monthly_cost,
      additional_note,
    });
    await newMess.save();

    console.log("✅ New Mess Registered:", mess_name);

    res.json({
      message: "Mess Registered Successfully!",
      redirect: "somepage.html",
    }); // Optional redirect
  } catch (error) {
    console.error("❌ Server error during mess registration:", error);
    res.status(500).json({ error: error.message });
  }
});

// ✅ API Endpoint to Fetch Mess Data (For Display)
app.get("/mess-list", async (req, res) => {
  try {
    const messList = await MessProfile.find();
    res.json(messList);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch mess data." });
  }
});
//update
// ✅ Search for Mess by Name
app.get("/messprofiles", async (req, res) => {
  try {
    const messName = req.query.name;
    const mess = await MessProfile.findOne({ mess_name: messName });

    if (!mess) {
      return res.status(404).json({ error: "Mess not found" });
    }

    res.json(mess);
  } catch (error) {
    console.error("❌ Error fetching mess profile:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ Update Mess Details
app.put("/messprofiles/update", async (req, res) => {
  try {
    const {
      mess_name,
      mess_address,
      contact_number,
      mess_time_menu,
      mess_type,
      monthly_cost,
      additional_note,
    } = req.body;

    if (!mess_name) {
      return res.status(400).json({ error: "mess_name is required" });
    }

    // Prepare update object dynamically
    const updateData = {};

    if (mess_address) updateData.mess_address = mess_address;
    if (contact_number) updateData.contact_number = contact_number;
    if (mess_time_menu) updateData.mess_time_menu = mess_time_menu;
    if (mess_type) updateData.mess_type = mess_type;
    if (monthly_cost) updateData.monthly_cost = monthly_cost;
    if (additional_note) updateData.additional_note = additional_note;

    // Perform the update
    const result = await MessProfile.updateOne(
      { mess_name: mess_name },
      { $set: updateData }
    );

    if (result.modifiedCount === 0) {
      return res
        .status(400)
        .json({ error: "Update failed. No changes detected." });
    }

    res.json({ message: "Mess updated successfully" });
  } catch (error) {
    console.error("❌ Error updating mess profile:", error);
    res.status(500).json({ error: "Server error" });
  }
  console.log("Received update request:", req.body);
});

// Start Server
app.listen(port, () => {
  console.log(`✅ Server is running on http://localhost:${port}`);
});

