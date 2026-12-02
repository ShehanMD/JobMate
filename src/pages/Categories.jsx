import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Briefcase,
  BriefcaseBusiness,
  Building2,
  Dumbbell,
  Factory,
  FlaskConical,
  GraduationCap,
  HandHeart,
  Headphones,
  HeartPulse,
  Landmark,
  Laptop,
  Layers,
  Megaphone,
  Palette,
  Plane,
  Radio,
  Scale,
  Shield,
  Ship,
  Shirt,
  ShoppingBag,
  Sprout,
  Truck,
  Users,
  Utensils,
  Wallet,
  Wrench,
  Zap,
} from "lucide-react";

import "./Categories.css";

const CATEGORIES = [
  { name: "All Vacancies", icon: BriefcaseBusiness },
  { name: "IT-Sware/DB/QA/Web/Graphics/GIS", icon: Laptop },
  { name: "IT-HWare/Networks/Systems", icon: Wrench },
  { name: "Accounting/Auditing/Finance", icon: Landmark },
  { name: "Banking & Finance/Insurance", icon: Wallet },
  { name: "Sales/Marketing/Merchandising", icon: ShoppingBag },
  { name: "HR/Training", icon: Users },
  { name: "Corporate Management/Analysts", icon: BriefcaseBusiness },
  { name: "Office Admin/Secretary/Receptionist", icon: Briefcase },
  { name: "Civil Eng/Interior Design/Architecture", icon: Building2 },
  { name: "IT-Telecoms", icon: Radio },
  { name: "Customer Relations/Public Relations", icon: Headphones },
  { name: "Logistics/Warehouse/Transport", icon: Truck },
  { name: "Eng-Mech/Auto/Elec", icon: Zap },
  { name: "Manufacturing/Operations", icon: Factory },
  { name: "Media/Advert/Communication", icon: Megaphone },
  { name: "Hotel/Restaurant/Hospitality", icon: Utensils },
  { name: "Travel/Tourism", icon: Plane },
  { name: "Sports/Fitness/Recreation", icon: Dumbbell },
  { name: "Medical/Nursing/Healthcare", icon: HeartPulse },
  { name: "Legal/Law", icon: Scale },
  { name: "Supervision/Quality Control", icon: Layers },
  { name: "Apparel/Clothing", icon: Shirt },
  { name: "Ticketing/Airline/Marine", icon: Plane },
  { name: "Education", icon: GraduationCap },
  { name: "R&D/Science/Research", icon: FlaskConical },
  { name: "Agriculture/Dairy/Environment", icon: Sprout },
  { name: "Security", icon: Shield },
  { name: "Fashion/Design/Beauty", icon: Palette },
  { name: "International Development", icon: HandHeart },
  { name: "KPO/BPO", icon: Headphones },
  { name: "Imports/Exports", icon: Ship },
];

function Categories() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredCategories = CATEGORIES.filter((cat) =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

const handleCategoryClick = (categoryName) => {
  if (categoryName === "All Vacancies") {
    navigate("/jobs");
    return;
  }
  navigate(`/jobs?category=${encodeURIComponent(categoryName)}`);
};

  return (
    <div className="cat-page">
      <div className="cat-container">
        {/* HEADER & SEARCH */}
        <div className="cat-header">
          <div>
            <h1>All Job Categories</h1>
            <p>Browse open roles across every industry on PattaJobs.</p>
          </div>

          <div className="cat-search-box">
            <Search size={18} className="cat-search-icon" />
            <input
              type="text"
              placeholder="Search categories"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* CATEGORIES GRID */}
        {filteredCategories.length > 0 ? (
          <div className="cat-grid">
            {filteredCategories.map((cat) => {
              const IconComponent = cat.icon;
              return (
                <button
                  type="button"
                  key={cat.name}
                  className="cat-card"
                  onClick={() => handleCategoryClick(cat.name)}
                >
                  <div className="cat-icon-wrap">
                    <IconComponent size={20} />
                  </div>
                  <h3>{cat.name}</h3>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="cat-empty">
            <p>No categories found matching "{searchTerm}".</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Categories;