"use client";

import React, { useState } from "react";
import {
  Menu as MenuIcon,
  Home,
  Search,
  ShoppingBag,
  User,
  ChevronRight,
  ChevronDown,
  ArrowRight,
  Edit,
  Copy,
  Share2,
  Trash2,
  Check,
  Plus,
  HelpCircle,
  Folder,
  File,
  Briefcase,
  Mountain,
  Shirt,
  Leaf,
  Wind,
  Trees,
  Wheat,
  Play,
  ArrowLeft,
  Heart,
  TrendingUp,
  Download,
  Columns3,
  MoreHorizontal,
  Calendar,
  AlertTriangle,
  X
} from "lucide-react";

// Components imports
import { Button } from "@/components/ui/Button";
import { ButtonGroup } from "@/components/ui/ButtonGroup";
import { ToggleButton } from "@/components/ui/ToggleButton";
import { Checkbox } from "@/components/ui/Checkbox";
import { Switch } from "@/components/ui/Switch";
import { Slider } from "@/components/ui/Slider";
import { Rating } from "@/components/ui/Rating";
import { TextField } from "@/components/ui/TextField";
import { Select, MultiSelect } from "@/components/ui/Select";
import { Autocomplete } from "@/components/ui/Autocomplete";
import { TransferList } from "@/components/ui/TransferList";
import { Accordion } from "@/components/ui/Accordion";
import { Dialog } from "@/components/ui/Dialog";
import { Progress } from "@/components/ui/Progress";
import { Skeleton } from "@/components/ui/Skeleton";
import { Snackbar } from "@/components/ui/Snackbar";
import { Drawer } from "@/components/ui/Drawer";
import { Avatar, AvatarGroup } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Chip } from "@/components/ui/Chip";
import { Divider } from "@/components/ui/Divider";
import { LineChart, BarChart, DoughnutChart, AreaChart } from "@/components/ui/Charts";

export default function DesignSystemPage() {
  // --- States for Interactions ---
  // Inputs
  const [toggleVal, setToggleVal] = useState(false);
  const [btnToggle, setBtnToggle] = useState("Linen");
  const [checkboxVal, setCheckboxVal] = useState(false);
  const [switchVal, setSwitchVal] = useState(false);
  const [sliderVal, setSliderVal] = useState(48);
  const [ratingVal, setRatingVal] = useState(4);
  const [multiSelectVal, setMultiSelectVal] = useState(["Organic Cotton", "Linen"]);
  const [acSelected, setAcSelected] = useState("");

  // Navigation
  const [bottomNavTab, setBottomNavTab] = useState("home");
  const [tabsIdx, setTabsIdx] = useState(0);

  // Overlays & Utils
  const [leftDrawerOpen, setLeftDrawerOpen] = useState(false);
  const [rightDrawerOpen, setRightDrawerOpen] = useState(false);
  const [menu1Open, setMenu1Open] = useState(false);
  const [menu2Open, setMenu2Open] = useState(false);
  const [menubarOpen, setMenubarOpen] = useState(false);
  const [speedDialOpen, setSpeedDialOpen] = useState(false);

  // Modals
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [scrollOpen, setScrollOpen] = useState(false);
  const [centerModalOpen, setCenterModalOpen] = useState(false);
  const [fullScreenModalOpen, setFullScreenModalOpen] = useState(false);

  // Snackbar
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMsg, setSnackbarMsg] = useState("");

  // Tree view
  const [tree1Open, setTree1Open] = useState(false);
  const [tree2Open, setTree2Open] = useState(false);

  // Transition box demo
  const [transType, setTransType] = useState("");
  const [transActive, setTransActive] = useState(false);

  // Date and Time Pickers
  const [dateSelected, setDateSelected] = useState(16);
  const [timeHour, setTimeHour] = useState("09");
  const [timeMinute, setTimeMinute] = useState("30");
  const [timePeriod, setTimePeriod] = useState("AM");

  // Grid search filter
  const [gridQuery, setGridQuery] = useState("");

  const triggerToast = (msg: string) => {
    setSnackbarMsg(msg);
    setSnackbarOpen(true);
  };

  // Grid data
  const gridRows = [
    { name: "The Field Jacket", collection: "Outdoor", price: 285, stock: 48, status: "Active", variant: "Outdoor" },
    { name: "The Stillness Robe", collection: "Home", price: 128, stock: 62, status: "Active", variant: "Home" },
    { name: "The Tuesday Shirt", collection: "Commuting", price: 112, stock: 3, status: "Low Stock", variant: "Commuting" },
    { name: "The Hearth Knit", collection: "Home", price: 154, stock: 0, status: "Archived", variant: "Home" },
  ];

  const filteredGridRows = gridRows.filter(
    (row) =>
      row.name.toLowerCase().includes(gridQuery.toLowerCase()) ||
      row.collection.toLowerCase().includes(gridQuery.toLowerCase())
  );

  const sections = [
    { id: "colors-typography", name: "Colors & Typography" },
    { id: "inputs", name: "Inputs" },
    { id: "surfaces", name: "Surfaces" },
    { id: "navigation", name: "Navigation" },
    { id: "utils", name: "Utils" },
    { id: "advanced", name: "Advanced" },
    { id: "lab", name: "Lab 🧪" },
  ];

  const handleTransition = (type: string) => {
    setTransType(type);
    setTransActive(false);
    setTimeout(() => {
      setTransActive(true);
    }, 50);
  };

  return (
    <div className="flex min-h-screen bg-ivory text-forest font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-sand/15 bg-cream p-6 flex flex-col justify-between hidden lg:flex sticky top-0 h-screen">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <span className="font-serif text-xl font-bold tracking-wider text-forest">TERRA</span>
            <span className="text-[9px] uppercase tracking-[.25em] text-sand font-semibold bg-sand/10 px-2 py-0.5 rounded">v2.0</span>
          </div>
          <nav className="space-y-1">
            {sections.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className="block px-3 py-2 text-sm font-medium text-bark/60 rounded-lg hover:bg-olive/5 hover:text-forest transition-colors"
              >
                {sec.name}
              </a>
            ))}
          </nav>
        </div>
        <div className="border-t border-sand/10 pt-4">
          <div className="bg-forest rounded-xl p-3 text-center">
            <p className="text-[9px] text-sand-light uppercase tracking-[.15em] font-semibold">Hospitality Logistics</p>
            <p className="font-serif text-sm font-semibold text-cream">247Food System</p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-12 max-w-5xl mx-auto overflow-y-auto">
        <header className="mb-10 flex justify-between items-center">
          <div>
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-forest mb-2">TERRA Design System</h1>
            <p className="text-sm text-bark/50">Modern earth-tone components for logistics & e-commerce applications.</p>
          </div>
          <div className="lg:hidden">
            <Button
              variant="outlined"
              size="xs"
              icon={<MenuIcon className="w-4 h-4" />}
              onClick={() => setLeftDrawerOpen(true)}
            />
          </div>
        </header>

        {/* 1. COLORS & TYPOGRAPHY */}
        <section id="colors-typography" className="mb-14 scroll-mt-6">
          <h2 className="font-serif text-2xl font-semibold text-forest mb-4 border-b border-sand/15 pb-2">Colors & Typography</h2>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            <div className="bg-ivory border border-sand/15 p-4 rounded-xl text-center shadow-xs">
              <div className="w-full h-8 bg-ivory rounded-md mb-2 border border-sand/10" />
              <p className="text-xs font-semibold">Ivory</p>
              <p className="text-[10px] text-bark/40 font-mono">#F5F0E8</p>
            </div>
            <div className="bg-cream border border-sand/15 p-4 rounded-xl text-center shadow-xs">
              <div className="w-full h-8 bg-cream rounded-md mb-2 border border-sand/10" />
              <p className="text-xs font-semibold">Cream</p>
              <p className="text-[10px] text-bark/40 font-mono">#FAF7F0</p>
            </div>
            <div className="bg-sand border border-sand/15 p-4 rounded-xl text-center shadow-xs text-cream">
              <div className="w-full h-8 bg-sand rounded-md mb-2" />
              <p className="text-xs font-semibold text-forest">Sand</p>
              <p className="text-[10px] text-forest/70 font-mono">#C4A882</p>
            </div>
            <div className="bg-forest border border-sand/15 p-4 rounded-xl text-center shadow-xs text-cream">
              <div className="w-full h-8 bg-forest rounded-md mb-2" />
              <p className="text-xs font-semibold">Orange</p>
              <p className="text-[10px] text-cream/70 font-mono">#ff4c00</p>
            </div>
            <div className="bg-olive border border-sand/15 p-4 rounded-xl text-center shadow-xs text-cream">
              <div className="w-full h-8 bg-olive rounded-md mb-2" />
              <p className="text-xs font-semibold">Olive</p>
              <p className="text-[10px] text-cream/70 font-mono">#6B7C5E</p>
            </div>
            <div className="bg-terracotta border border-sand/15 p-4 rounded-xl text-center shadow-xs text-cream">
              <div className="w-full h-8 bg-terracotta rounded-md mb-2" />
              <p className="text-xs font-semibold">Terracotta</p>
              <p className="text-[10px] text-cream/70 font-mono">#C4704B</p>
            </div>
            <div className="bg-bark border border-sand/15 p-4 rounded-xl text-center shadow-xs text-cream">
              <div className="w-full h-8 bg-bark rounded-md mb-2" />
              <p className="text-xs font-semibold">Bark</p>
              <p className="text-[10px] text-cream/70 font-mono">#5C4A3A</p>
            </div>
            <div className="bg-white border border-sand/15 p-4 rounded-xl text-center shadow-xs">
              <div className="w-full h-8 bg-white rounded-md mb-2 border border-sand/10" />
              <p className="text-xs font-semibold">White</p>
              <p className="text-[10px] text-bark/40 font-mono">#FFFFFF</p>
            </div>
          </div>

          <div className="bg-cream border border-sand/12 rounded-xl p-6 space-y-4">
            <div>
              <span className="text-[9px] uppercase tracking-wider text-bark/40 font-mono">font-serif (EB Garamond)</span>
              <h3 className="font-serif text-3xl font-medium text-forest">The quick brown fox jumps over the lazy dog.</h3>
            </div>
            <Divider />
            <div>
              <span className="text-[9px] uppercase tracking-wider text-bark/40 font-mono">font-sans (Inter)</span>
              <p className="font-sans text-sm text-bark/70 leading-relaxed">
                Logistics fulfillment requires sustainable and premium frameworks. Organic linen and plant-waxed cotton are sourced from local farms to ensure complete carbon neutrality.
              </p>
            </div>
          </div>
        </section>

        {/* 2. INPUTS */}
        <section id="inputs" className="mb-14 scroll-mt-6">
          <h2 className="font-serif text-2xl font-semibold text-forest mb-4 border-b border-sand/15 pb-2">Inputs</h2>

          <div className="space-y-8">
            {/* Buttons & Button Groups */}
            <div className="bg-cream border border-sand/12 rounded-xl p-6">
              <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold mb-4">Buttons & Toggle Groups</h3>
              <div className="flex flex-wrap gap-3 mb-6 items-center">
                <Button variant="contained" size="xs">XS Contained</Button>
                <Button variant="contained" size="sm">SM Contained</Button>
                <Button variant="outlined" size="sm">Outlined</Button>
                <Button variant="ghost" size="sm">Ghost</Button>
                <Button variant="contained" size="sm" loading>Loading</Button>
                <Button variant="accent" size="sm">Terracotta</Button>
                <Button variant="secondary" size="sm">Olive</Button>
                <Button variant="dark" size="sm">Bark</Button>
                <Button variant="outlined" size="sm" icon={<Plus className="w-3.5 h-3.5" />}>Add Item</Button>
              </div>

              <div className="flex flex-wrap gap-6 items-center">
                <ButtonGroup variant="square">
                  <Button variant="outlined" size="xs">Left</Button>
                  <Button variant="outlined" size="xs">Center</Button>
                  <Button variant="outlined" size="xs">Right</Button>
                </ButtonGroup>

                <ButtonGroup variant="pill">
                  <ToggleButton selected={btnToggle === "Linen"} onChange={() => setBtnToggle("Linen")}>Linen</ToggleButton>
                  <ToggleButton selected={btnToggle === "Cotton"} onChange={() => setBtnToggle("Cotton")}>Cotton</ToggleButton>
                  <ToggleButton selected={btnToggle === "Hemp"} onChange={() => setBtnToggle("Hemp")}>Hemp</ToggleButton>
                </ButtonGroup>
              </div>
            </div>

            {/* Checkbox, Switch, Slider, Rating */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-cream border border-sand/12 rounded-xl p-6 space-y-4">
                <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold mb-2">Switches & Checkboxes</h3>
                <Checkbox
                  label="Accept sustainable packaging standards"
                  checked={checkboxVal}
                  onChange={setCheckboxVal}
                />
                <Checkbox
                  label="Requires thermal cooling container"
                  checked={true}
                  disabled
                />
                <Divider />
                <Switch
                  label="Enable real-time SMS notifications"
                  checked={switchVal}
                  onChange={setSwitchVal}
                />
                <Switch
                  label="Archive historic orders"
                  checked={false}
                  disabled
                />
              </div>

              <div className="bg-cream border border-sand/12 rounded-xl p-6 space-y-6">
                <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold">Sliders & Ratings</h3>
                <Slider
                  label="Target Delivery Radius (km)"
                  value={sliderVal}
                  min={10}
                  max={150}
                  valueFormatter={(v) => `${v} km`}
                  onChange={setSliderVal}
                />

                <div className="flex items-center justify-between">
                  <span className="text-xs text-bark/60">Supplier Rating</span>
                  <Rating value={ratingVal} onChange={setRatingVal} />
                </div>
              </div>
            </div>

            {/* Text Field & Select Dropdowns */}
            <div className="bg-cream border border-sand/12 rounded-xl p-6 space-y-6">
              <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold">Form Fields & Select</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextField label="Supplier Name" placeholder="Enter supplier brand..." />
                <TextField label="Fulfillment Cost" type="number" startAdornment="£" endAdornment="GBP" placeholder="0.00" />
                <TextField label="Notes/Instructions" type="textarea" placeholder="Write custom loading dock instructions..." />
                <div className="space-y-4">
                  <Select
                    label="Primary Material Category"
                    options={[
                      { value: "cotton", label: "Organic Cotton" },
                      { value: "linen", label: "Flax Linen" },
                      { value: "hemp", label: "Industrial Hemp" },
                    ]}
                  />
                  <MultiSelect
                    label="Certifications Applied"
                    selectedItems={multiSelectVal}
                    onChange={setMultiSelectVal}
                  />
                </div>
              </div>
            </div>

            {/* Autocomplete & Transfer List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-cream border border-sand/12 rounded-xl p-6 space-y-4">
                <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold">Search Autocomplete</h3>
                <Autocomplete
                  label="Search Material Database"
                  placeholder="Type 'l' or 'c'..."
                  items={["Linen", "Organic Cotton", "Hemp Blend", "Tencel Lyocell", "Recycled Wool", "Plant-Based Dyes"]}
                  onSelect={(item) => {
                    setAcSelected(item);
                    triggerToast(`Selected: ${item}`);
                  }}
                />
                {acSelected && <p className="text-xs text-olive font-medium mt-2">Active Selection: {acSelected}</p>}
              </div>

              <div className="bg-cream border border-sand/12 rounded-xl p-6">
                <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold mb-4">Transfer List</h3>
                <TransferList
                  onTransferMessage={(msg) => triggerToast(msg)}
                />
              </div>
            </div>
          </div>
        </section>

        {/* 3. SURFACES */}
        <section id="surfaces" className="mb-14 scroll-mt-6">
          <h2 className="font-serif text-2xl font-semibold text-forest mb-4 border-b border-sand/15 pb-2">Surfaces</h2>

          <div className="space-y-6">
            {/* App Bar Show */}
            <div className="bg-cream border border-sand/12 rounded-xl p-5">
              <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold mb-4">App Bars</h3>
              <div className="border border-sand/15 rounded-lg overflow-hidden space-y-2">
                <div className="h-14 bg-cream border-b border-sand/15 flex items-center justify-between px-5">
                  <div className="flex items-center gap-3">
                    <span className="font-serif text-lg font-semibold text-forest">TERRA</span>
                    <span className="text-[9px] uppercase tracking-[.2em] text-sand">Kitchen</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Avatar initials="S" size="xs" status="online" />
                  </div>
                </div>

                <div className="h-14 bg-forest flex items-center justify-between px-5 text-cream">
                  <div className="flex items-center gap-3">
                    <span className="font-serif text-lg font-semibold text-cream">TERRA</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-all">
                      <Search className="w-4 h-4 text-cream/70" />
                    </button>
                    <button className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-all">
                      <ShoppingBag className="w-4 h-4 text-cream/70" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Cards Showcase */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <div className="bg-cream border border-sand/12 rounded-xl overflow-hidden hover:shadow-md transition-shadow">
                <div className="aspect-[16/10] overflow-hidden bg-sand/10 relative">
                  <img
                    src="https://picsum.photos/seed/lib-card-jacket/600/380.jpg"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    alt="Jacket"
                  />
                  <Badge content="Outdoor" variant="terracotta" className="absolute top-3 left-3" />
                </div>
                <div className="p-5">
                  <h3 className="font-serif text-lg font-medium text-forest mb-1">The Field Jacket</h3>
                  <p className="text-xs text-bark/50 mb-3">Plant-waxed organic cotton for every adventure.</p>
                  <div className="flex items-center justify-between mt-4">
                    <span className="font-serif text-lg font-semibold text-forest">£285</span>
                    <Button variant="contained" size="xs" onClick={() => triggerToast("Added to bag")}>Add</Button>
                  </div>
                </div>
              </div>

              <div className="bg-cream border border-sand/12 rounded-xl p-5 hover:shadow-md transition-shadow flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-lg bg-olive/8 flex items-center justify-center">
                      <Leaf className="w-4 h-4 text-olive" />
                    </div>
                    <span className="text-[10px] font-medium text-olive bg-olive/8 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                      <TrendingUp className="w-2.5 h-2.5" />+12%
                    </span>
                  </div>
                  <p className="font-serif text-2xl font-semibold text-forest">94%</p>
                  <p className="text-xs text-bark/40 mt-0.5">Organic material usage</p>
                </div>
                <Progress value={94} color="olive" className="mt-4" />
              </div>

              <div className="bg-forest rounded-xl p-5 text-cream flex flex-col justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[.2em] text-sand-light mb-2">Featured Collection</p>
                  <h3 className="font-serif text-lg font-medium text-cream mb-1">The Outdoor Capsule</h3>
                  <p className="text-xs text-cream/50">The Outdoor capsule is designed for life beyond walls.</p>
                </div>
                <button
                  onClick={() => triggerToast("Exploring collections")}
                  className="inline-flex items-center gap-1.5 text-sand-light text-xs uppercase tracking-[.12em] font-medium hover:text-cream transition-colors mt-6 text-left cursor-pointer"
                >
                  Explore <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 4. NAVIGATION */}
        <section id="navigation" className="mb-14 scroll-mt-6">
          <h2 className="font-serif text-2xl font-semibold text-forest mb-4 border-b border-sand/15 pb-2">Navigation</h2>

          <div className="space-y-6">
            {/* Bottom Nav */}
            <div className="bg-cream border border-sand/12 rounded-xl p-6 flex flex-col items-center">
              <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold self-start mb-4">Bottom Navigation</h3>
              <div className="inline-flex bg-white border border-sand/15 rounded-2xl px-2 py-1.5 gap-1 shadow-sm">
                {[
                  { id: "home", label: "Home", icon: <Home className="w-5 h-5" /> },
                  { id: "search", label: "Search", icon: <Search className="w-5 h-5" /> },
                  { id: "bag", label: "Bag", icon: <ShoppingBag className="w-5 h-5" /> },
                  { id: "profile", label: "Profile", icon: <User className="w-5 h-5" /> },
                ].map((tab) => {
                  const isActive = bottomNavTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setBottomNavTab(tab.id)}
                      className={`flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-xl transition-all cursor-pointer ${
                        isActive ? "text-forest" : "text-bark/35 hover:text-bark/50"
                      }`}
                    >
                      {tab.icon}
                      <span className="text-[9px] font-medium">{tab.label}</span>
                      {isActive && <span className="w-4 h-0.5 rounded-full bg-forest mt-0.5" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Breadcrumbs & Drawers Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-cream border border-sand/12 rounded-xl p-6 space-y-4">
                <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold">Breadcrumbs</h3>
                <nav className="flex items-center gap-1.5 text-xs text-bark/40">
                  <a href="#" className="hover:text-forest transition-colors">Home</a>
                  <ChevronRight className="w-3 h-3 text-bark/20" />
                  <a href="#" className="hover:text-forest transition-colors">Collection</a>
                  <ChevronRight className="w-3 h-3 text-bark/20" />
                  <span className="text-forest font-medium">Outdoor</span>
                </nav>

                <nav className="flex items-center gap-1.5 text-xs text-bark/40">
                  <a href="#" className="hover:text-forest transition-colors">Home</a>
                  <span>/</span>
                  <a href="#" className="hover:text-forest transition-colors">Products</a>
                  <span>/</span>
                  <span className="text-forest font-medium">Detail</span>
                </nav>
              </div>

              <div className="bg-cream border border-sand/12 rounded-xl p-6">
                <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold mb-4">Slide-Out Drawers</h3>
                <div className="flex gap-3">
                  <Button variant="contained" size="sm" onClick={() => setLeftDrawerOpen(true)}>Left Drawer</Button>
                  <Button variant="outlined" size="sm" onClick={() => setRightDrawerOpen(true)}>Right Drawer</Button>
                </div>
              </div>
            </div>

            {/* Menus & Dropdowns */}
            <div className="bg-cream border border-sand/12 rounded-xl p-6">
              <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold mb-4">Menus & Menubars</h3>
              <div className="flex flex-wrap gap-4 relative">
                {/* Actions Dropdown */}
                <div className="relative">
                  <Button
                    variant="outlined"
                    size="sm"
                    icon={<ChevronDown className="w-3.5 h-3.5" />}
                    iconPosition="right"
                    onClick={() => setMenu1Open(!menu1Open)}
                  >
                    Actions
                  </Button>
                  {menu1Open && (
                    <div className="absolute top-full left-0 mt-1 w-48 bg-cream border border-sand/15 rounded-xl shadow-md p-1 z-10">
                      <button
                        onClick={() => {
                          setMenu1Open(false);
                          triggerToast("Edit clicked");
                        }}
                        className="w-full text-left px-3 py-2 text-sm text-bark/70 rounded-lg hover:bg-olive/5 hover:text-forest transition-colors flex items-center gap-2 cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => {
                          setMenu1Open(false);
                          triggerToast("Duplicate clicked");
                        }}
                        className="w-full text-left px-3 py-2 text-sm text-bark/70 rounded-lg hover:bg-olive/5 hover:text-forest transition-colors flex items-center gap-2 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" /> Duplicate
                      </button>
                      <Divider className="my-1" />
                      <button
                        onClick={() => {
                          setMenu1Open(false);
                          triggerToast("Delete clicked");
                        }}
                        className="w-full text-left px-3 py-2 text-sm text-terracotta rounded-lg hover:bg-terracotta/5 transition-colors flex items-center gap-2 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  )}
                </div>

                {/* Sort Dropdown */}
                <div className="relative">
                  <Button
                    variant="outlined"
                    size="sm"
                    icon={<ChevronDown className="w-3.5 h-3.5" />}
                    iconPosition="right"
                    onClick={() => setMenu2Open(!menu2Open)}
                  >
                    Sort By
                  </Button>
                  {menu2Open && (
                    <div className="absolute top-full left-0 mt-1 w-44 bg-cream border border-sand/15 rounded-xl shadow-md p-1 z-10">
                      <button className="w-full text-left px-3 py-2 text-sm text-forest rounded-lg bg-olive/5 font-medium flex items-center gap-2">
                        <Check className="w-3 h-3 text-olive" /> Name A-Z
                      </button>
                      <button className="w-full text-left px-3 py-2 text-sm text-bark/70 rounded-lg hover:bg-olive/5 transition-colors cursor-pointer">
                        Price Low-High
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-cream border border-sand/12 rounded-xl p-6 space-y-4">
              <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold">Tabs</h3>
              <div className="flex border-b border-sand/15">
                {["Overview", "Specifications", "Reviews"].map((tab, idx) => (
                  <button
                    key={tab}
                    onClick={() => setTabsIdx(idx)}
                    className={`px-4 py-2.5 text-xs font-medium border-b-2 transition-all cursor-pointer -mb-px ${
                      tabsIdx === idx
                        ? "text-forest border-forest font-semibold"
                        : "text-bark/40 border-transparent hover:text-bark/60"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="p-2 text-sm text-bark/60 leading-relaxed">
                {tabsIdx === 0 && "Overview: The Field Jacket features plant-waxed cotton sourced from Yorkshire."}
                {tabsIdx === 1 && "Specifications: 100% GOTS Cotton, 340gsm, 8 pockets, solid brass snaps."}
                {tabsIdx === 2 && "Reviews: ★★★★★ 'Hands down the best jacket I own' - Daniel"}
              </div>
            </div>
          </div>
        </section>

        {/* 5. UTILS */}
        <section id="utils" className="mb-14 scroll-mt-6">
          <h2 className="font-serif text-2xl font-semibold text-forest mb-4 border-b border-sand/15 pb-2">Utils</h2>

          <div className="space-y-6">
            {/* Modal Actions */}
            <div className="bg-cream border border-sand/12 rounded-xl p-6">
              <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold mb-4">Modals & Popups</h3>
              <div className="flex flex-wrap gap-3">
                <Button variant="contained" size="sm" onClick={() => setConfirmOpen(true)}>Confirm Alert</Button>
                <Button variant="contained" size="sm" onClick={() => setFormOpen(true)}>Form Modal</Button>
                <Button variant="contained" size="sm" onClick={() => setScrollOpen(true)}>Scrollable Modal</Button>
                <Button variant="outlined" size="sm" onClick={() => setCenterModalOpen(true)}>Centered Modal</Button>
                <Button variant="outlined" size="sm" onClick={() => setFullScreenModalOpen(true)}>Full Screen Modal</Button>
              </div>
            </div>

            {/* Transition Demo */}
            <div className="bg-cream border border-sand/12 rounded-xl p-6 space-y-4">
              <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold">Transition Animations</h3>
              <div className="flex flex-wrap gap-2">
                {["fade", "grow", "slide", "zoom"].map((type) => (
                  <Button key={type} variant="outlined" size="xs" onClick={() => handleTransition(type)}>
                    {type}
                  </Button>
                ))}
              </div>
              <div className="w-full h-24 bg-forest/5 rounded-xl border border-sand/10 flex items-center justify-center overflow-hidden">
                {transActive ? (
                  <div
                    className={`transition-all duration-400 text-sm font-semibold text-forest flex items-center gap-2`}
                    style={{
                      opacity: transActive ? 1 : 0,
                      transform:
                        transType === "zoom"
                          ? "scale(1)"
                          : transType === "slide"
                          ? "translateY(0)"
                          : transType === "grow"
                          ? "scale(1.1)"
                          : "none",
                    }}
                  >
                    <Play className="w-4 h-4 text-olive fill-olive" /> Executed {transType} transition!
                  </div>
                ) : (
                  <p className="text-xs text-bark/30">Click a transition button to preview</p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 6. ADVANCED */}
        <section id="advanced" className="mb-14 scroll-mt-6">
          <h2 className="font-serif text-2xl font-semibold text-forest mb-4 border-b border-sand/15 pb-2">Advanced</h2>

          <div className="space-y-6">
            {/* Filtering Data Grid */}
            <div className="bg-cream border border-sand/12 rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3 border-b border-sand/10">
                <div className="flex items-center gap-2 bg-ivory rounded-lg px-3 py-1.5 border border-sand/12">
                  <Search className="w-3.5 h-3.5 text-bark/25" />
                  <input
                    type="text"
                    placeholder="Filter products..."
                    value={gridQuery}
                    onChange={(e) => setGridQuery(e.target.value)}
                    className="bg-transparent text-xs text-forest placeholder-bark/25 outline-none w-40"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-bark/40">{filteredGridRows.length} rows</span>
                  <button className="w-7 h-7 rounded bg-ivory border border-sand/15 flex items-center justify-center text-bark/40 hover:text-forest transition-colors">
                    <Columns3 className="w-3.5 h-3.5" />
                  </button>
                  <button className="w-7 h-7 rounded bg-ivory border border-sand/15 flex items-center justify-center text-bark/40 hover:text-forest transition-colors">
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[500px]">
                  <thead>
                    <tr className="border-b border-sand/15 bg-ivory/50">
                      <th className="text-left text-[10px] uppercase tracking-[.15em] text-bark/40 font-medium px-4 py-2.5 w-8">
                        <input type="checkbox" className="rounded border-sand/30" />
                      </th>
                      <th className="text-left text-[10px] uppercase tracking-[.15em] text-bark/40 font-medium px-4 py-2.5">
                        Product
                      </th>
                      <th className="text-left text-[10px] uppercase tracking-[.15em] text-bark/40 font-medium px-4 py-2.5">
                        Collection
                      </th>
                      <th className="text-right text-[10px] uppercase tracking-[.15em] text-bark/40 font-medium px-4 py-2.5">
                        Price
                      </th>
                      <th className="text-right text-[10px] uppercase tracking-[.15em] text-bark/40 font-medium px-4 py-2.5">
                        Stock
                      </th>
                      <th className="text-right text-[10px] uppercase tracking-[.15em] text-bark/40 font-medium px-4 py-2.5">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredGridRows.map((row) => (
                      <tr key={row.name} className="border-b border-sand/8 hover:bg-ivory/50 transition-colors">
                        <td className="px-4 py-2.5">
                          <input type="checkbox" className="rounded border-sand/30" />
                        </td>
                        <td className="px-4 py-2.5 text-sm font-medium text-forest">{row.name}</td>
                        <td className="px-4 py-2.5">
                          <Badge content={row.collection} variant={row.variant === "Outdoor" ? "terracotta" : row.variant === "Home" ? "olive" : "forest"} />
                        </td>
                        <td className="px-4 py-2.5 text-sm text-bark/70 text-right">£{row.price}</td>
                        <td className="px-4 py-2.5 text-sm text-right">{row.stock}</td>
                        <td className="px-4 py-2.5 text-right">
                          <Badge content={row.status} variant={row.status === "Active" ? "forest" : "bark"} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Date & Time Pickers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-cream border border-sand/12 rounded-xl p-5 space-y-4">
                <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold">Date Picker</h3>
                <div className="border border-sand/15 rounded-xl overflow-hidden bg-white shadow-xs max-w-[280px]">
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-sand/10 bg-ivory/20">
                    <span className="text-xs font-semibold text-forest">June 2025</span>
                  </div>
                  <div className="grid grid-cols-7 gap-1 text-center p-2">
                    {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((day) => (
                      <span key={day} className="text-[9px] text-bark/30 py-1">{day}</span>
                    ))}
                    {Array.from({ length: 30 }, (_, idx) => {
                      const dayNum = idx + 1;
                      const isSelected = dayNum === dateSelected;
                      return (
                        <button
                          key={dayNum}
                          onClick={() => setDateSelected(dayNum)}
                          className={`w-6 h-6 rounded-full text-xs flex items-center justify-center mx-auto transition-colors cursor-pointer ${
                            isSelected ? "bg-forest text-cream font-bold" : "text-bark/70 hover:bg-forest/5"
                          }`}
                        >
                          {dayNum}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="bg-cream border border-sand/12 rounded-xl p-5 space-y-4">
                <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold">Time Picker</h3>
                <div className="border border-sand/15 rounded-xl p-4 bg-white shadow-xs max-w-[220px]">
                  <div className="flex items-center justify-center gap-2 font-serif text-2xl font-bold text-forest">
                    <span>{timeHour}</span>
                    <span className="text-bark/20">:</span>
                    <span>{timeMinute}</span>
                    <span className="text-xs font-medium font-sans text-olive ml-2 bg-olive/5 px-2 py-0.5 rounded">
                      {timePeriod}
                    </span>
                  </div>
                  <div className="flex justify-center gap-3 mt-3">
                    <Button variant="outlined" size="xs" onClick={() => setTimeHour(timeHour === "09" ? "10" : "09")}>Hr</Button>
                    <Button variant="outlined" size="xs" onClick={() => setTimeMinute(timeMinute === "30" ? "45" : "30")}>Min</Button>
                    <Button variant="outlined" size="xs" onClick={() => setTimePeriod(timePeriod === "AM" ? "PM" : "AM")}>Period</Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Custom SVG Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-cream border border-sand/12 rounded-xl p-5">
                <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold mb-4">Line Chart — Revenue</h3>
                <LineChart />
              </div>

              <div className="bg-cream border border-sand/12 rounded-xl p-5">
                <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold mb-4">Bar Chart — Materials</h3>
                <BarChart />
              </div>

              <div className="bg-cream border border-sand/12 rounded-xl p-5">
                <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold mb-4">Doughnut — Collections</h3>
                <DoughnutChart />
              </div>

              <div className="bg-cream border border-sand/12 rounded-xl p-5">
                <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold mb-4">Area Chart — Community</h3>
                <AreaChart />
              </div>
            </div>

            {/* Tree View */}
            <div className="bg-cream border border-sand/12 rounded-xl p-6">
              <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold mb-4">Tree View</h3>
              <div className="space-y-1">
                <div>
                  <button
                    onClick={() => setTree1Open(!tree1Open)}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left hover:bg-forest/5 cursor-pointer"
                  >
                    <ChevronRight className={`w-3.5 h-3.5 text-bark/30 transition-transform ${tree1Open ? "rotate-90" : ""}`} />
                    <Folder className="w-4 h-4 text-sand" />
                    <span className="text-sm font-medium text-forest">Collections</span>
                  </button>
                  {tree1Open && (
                    <div className="ml-7 space-y-1 mt-1">
                      <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left cursor-pointer hover:bg-forest/5">
                        <Shirt className="w-3.5 h-3.5 text-olive" />
                        <span className="text-xs text-bark/70">Home</span>
                      </div>
                      <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left cursor-pointer hover:bg-forest/5">
                        <Briefcase className="w-3.5 h-3.5 text-forest" />
                        <span className="text-xs text-bark/70">Commuting</span>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <button
                    onClick={() => setTree2Open(!tree2Open)}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left hover:bg-forest/5 cursor-pointer"
                  >
                    <ChevronRight className={`w-3.5 h-3.5 text-bark/30 transition-transform ${tree2Open ? "rotate-90" : ""}`} />
                    <Folder className="w-4 h-4 text-sand" />
                    <span className="text-sm font-medium text-forest">Materials</span>
                  </button>
                  {tree2Open && (
                    <div className="ml-7 space-y-1 mt-1">
                      <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left cursor-pointer hover:bg-forest/5">
                        <Wheat className="w-3.5 h-3.5 text-olive" />
                        <span className="text-xs text-bark/70">Organic Cotton</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. LAB */}
        <section id="lab" className="mb-14 scroll-mt-6">
          <h2 className="font-serif text-2xl font-semibold text-forest mb-4 border-b border-sand/15 pb-2">Lab</h2>

          <div className="space-y-6">
            {/* Timeline */}
            <div className="bg-cream border border-sand/12 rounded-xl p-6">
              <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold mb-4">Timeline</h3>
              <div className="relative pl-8 space-y-6">
                <div className="absolute left-3 top-2 bottom-2 w-px bg-sand/20" />
                <div className="relative">
                  <div className="absolute -left-[25px] top-1 w-4 h-4 rounded-full bg-olive border-2 border-cream z-10" />
                  <p className="text-[10px] uppercase tracking-[.15em] text-olive font-semibold mb-1">March 2024</p>
                  <h4 className="text-sm font-medium text-forest mb-1">Brand Founded</h4>
                  <p className="text-xs text-bark/50">TERRA launched with 8 essential capsule pieces.</p>
                </div>
                <div className="relative">
                  <div className="absolute -left-[25px] top-1 w-4 h-4 rounded-full bg-olive border-2 border-cream z-10" />
                  <p className="text-[10px] uppercase tracking-[.15em] text-olive font-semibold mb-1">June 2024</p>
                  <h4 className="text-sm font-medium text-forest mb-1">smartforceUK partnership</h4>
                  <p className="text-xs text-bark/50">Began values-driven recruitment for artisan roles.</p>
                </div>
                <div className="relative">
                  <div className="absolute -left-[25px] top-1 w-4 h-4 rounded-full bg-terracotta border-2 border-cream z-10" />
                  <p className="text-[10px] uppercase tracking-[.15em] text-terracotta font-semibold mb-1">January 2025</p>
                  <h4 className="text-sm font-medium text-forest mb-1">Circular programme launched</h4>
                  <p className="text-xs text-bark/50">Repair, upcycle, and compost services went live.</p>
                </div>
                <div className="relative">
                  <div className="absolute -left-[25px] top-1 w-4 h-4 rounded-full bg-forest border-2 border-cream z-10" />
                  <p className="text-[10px] uppercase tracking-[.15em] text-forest font-semibold mb-1">June 2025</p>
                  <h4 className="text-sm font-medium text-forest mb-1">120+ components in design system</h4>
                  <p className="text-xs text-bark/50">Full component library completed — inputs, data display, feedback.</p>
                </div>
                <div className="relative opacity-40">
                  <div className="absolute -left-[25px] top-1 w-4 h-4 rounded-full border-2 border-sand/30 bg-cream z-10" />
                  <p className="text-[10px] uppercase tracking-[.15em] text-bark/30 font-semibold mb-1">Future</p>
                  <h4 className="text-sm font-medium text-bark/40 mb-1">International expansion</h4>
                  <p className="text-xs text-bark/30">Planning European and North American distribution partnerships.</p>
                </div>
              </div>
            </div>

            {/* Accordion Collapsible */}
            <div className="bg-cream border border-sand/12 rounded-xl p-6">
              <h3 className="text-xs uppercase tracking-wider text-bark/40 font-semibold mb-4">Accordions</h3>
              <Accordion
                items={[
                  {
                    id: "acc1",
                    title: "What is GOTS certification?",
                    content: "The Global Organic Textile Standard (GOTS) is the leading worldwide processing standard for organic fibres, including ecological and social criteria.",
                  },
                  {
                    id: "acc2",
                    title: "What are your carbon neutral shipping protocols?",
                    content: "We utilize electric cargo vehicles for local hospitality dispatching and offset long-haul freight through accredited reforestation partnerships.",
                  },
                ]}
              />
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="text-center py-10 border-t border-sand/15 mt-12">
          <p className="font-serif text-lg text-forest mb-1">TERRA Design System Catalog</p>
          <p className="text-xs text-bark/30">21 React Components · Earth-tone Precision · v2.0</p>
        </footer>
      </main>

      {/* --- DRAWERS --- */}
      <Drawer isOpen={leftDrawerOpen} onClose={() => setLeftDrawerOpen(false)} title="TERRA Catalog" anchor="left">
        <nav className="space-y-1">
          {sections.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              onClick={() => setLeftDrawerOpen(false)}
              className="block px-3 py-2 text-sm font-medium text-bark/60 rounded-lg hover:bg-olive/5 hover:text-forest transition-colors"
            >
              {sec.name}
            </a>
          ))}
        </nav>
      </Drawer>

      <Drawer isOpen={rightDrawerOpen} onClose={() => setRightDrawerOpen(false)} title="Shopping Bag (3)" anchor="right">
        <div className="space-y-3">
          <div className="flex gap-3 p-3 rounded-xl bg-white border border-sand/10">
            <div className="w-12 h-12 rounded-lg bg-sand/10 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-forest truncate">The Field Jacket</p>
              <p className="text-[10px] text-bark/40">Size M · 1 qty</p>
              <p className="text-xs font-semibold text-forest mt-1">£285</p>
            </div>
          </div>
        </div>
        <div className="border-t border-sand/10 pt-4 mt-6">
          <Button variant="contained" className="w-full" size="sm" onClick={() => triggerToast("Checkout initiated")}>
            Checkout
          </Button>
        </div>
      </Drawer>

      {/* --- MODAL DIALOGS --- */}
      {/* 1. Confirm Dialog */}
      <Dialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Remove Item?"
        footer={
          <>
            <Button variant="outlined" onClick={() => setConfirmOpen(false)}>Cancel</Button>
            <Button variant="accent" onClick={() => {
              setConfirmOpen(false);
              triggerToast("Item removed successfully");
            }}>Remove</Button>
          </>
        }
      >
        <div className="text-center py-4">
          <AlertTriangle className="w-12 h-12 text-terracotta mx-auto mb-3" />
          <p className="text-sm text-bark/60">Are you sure you want to remove The Field Jacket from your collection?</p>
        </div>
      </Dialog>

      {/* 2. Form Dialog */}
      <Dialog
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title="Add a Note"
        footer={
          <Button variant="contained" className="w-full" onClick={() => {
            setFormOpen(false);
            triggerToast("Note saved");
          }}>Save Note</Button>
        }
      >
        <div className="space-y-4">
          <TextField label="Note Title" placeholder="Enter note title..." />
          <TextField label="Message" type="textarea" placeholder="Write message..." />
        </div>
      </Dialog>

      {/* 3. Scrollable Dialog */}
      <Dialog
        isOpen={scrollOpen}
        onClose={() => setScrollOpen(false)}
        title="Order Details"
        scrollable
        footer={
          <Button variant="contained" onClick={() => {
            setScrollOpen(false);
            triggerToast("Order Confirmed");
          }}>Confirm Order</Button>
        }
      >
        <div className="space-y-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex justify-between items-center py-2 border-b border-sand/5">
              <span>Item Row #{i + 1}</span>
              <span className="font-semibold">£45.00</span>
            </div>
          ))}
        </div>
      </Dialog>

      {/* 4. Centered Modal */}
      <Dialog
        isOpen={centerModalOpen}
        onClose={() => setCenterModalOpen(false)}
        title="Centered Modal"
        footer={<Button variant="contained" onClick={() => setCenterModalOpen(false)}>Close</Button>}
      >
        <p className="text-sm text-bark/60 leading-relaxed">
          This is a standard centered modal overlaying the main page viewport, with GOTS-standard glassmorphism blur backdrop.
        </p>
      </Dialog>

      {/* 5. Full Screen Modal */}
      <Dialog
        isOpen={fullScreenModalOpen}
        onClose={() => setFullScreenModalOpen(false)}
        title="Full Screen Modal"
        footer={<Button variant="contained" className="w-full" onClick={() => setFullScreenModalOpen(false)}>Done</Button>}
      >
        <p className="text-sm text-bark/60 mb-4">
          This dialog automatically sizes itself on mobile layouts to fill the view, and locks page scroll behavior.
        </p>
        <div className="bg-ivory rounded-xl p-4 border border-sand/15">
          <p className="text-xs text-bark/50">Perfect for filters, complex data entry forms, and detail views.</p>
        </div>
      </Dialog>

      {/* --- SNACKBAR TOAST --- */}
      <Snackbar
        isOpen={snackbarOpen}
        message={snackbarMsg}
        onClose={() => setSnackbarOpen(false)}
      />
    </div>
  );
}
