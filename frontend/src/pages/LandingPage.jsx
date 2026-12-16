
import "./LandingPage.css";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search, MapPin, BriefcaseBusiness, Users, FileText,
  ArrowRight, Building2, Menu, X, CheckCircle2,
  TrendingUp, UserRound, CalendarCheck, Sparkles
} from "lucide-react";

function LandingPage() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const searchJobs = (e) => {
    e.preventDefault();
    navigate(
      `/seeker/jobs?search=${encodeURIComponent(keyword)}&location=${encodeURIComponent(location)}`
    );
  };

  const categories = [
    { name: "Technology", icon: "💻", description: "Software, IT & development" },
    { name: "Marketing", icon: "📈", description: "Digital & brand marketing" },
    { name: "Finance", icon: "💰", description: "Accounting & banking" },
    { name: "Design", icon: "🎨", description: "Creative & UI/UX roles" },
    { name: "Human Resources", icon: "👥", description: "People & recruitment" },
    { name: "Sales", icon: "🤝", description: "Business & sales roles" }
  ];

  const opportunities = [
    {
      title: "Software Developer",
      type: "Technology",
      description: "Explore opportunities in software development and engineering.",
      icon: "💻"
    },
    {
      title: "UI/UX Designer",
      type: "Design",
      description: "Discover roles creating meaningful digital experiences.",
      icon: "🎨"
    },
    {
      title: "Digital Marketing",
      type: "Marketing",
      description: "Find opportunities in digital campaigns and brand growth.",
      icon: "📊"
    }
  ];

  return (
    <div className="landing-page">

      {/* NAVIGATION */}
      <header className="landing-navbar">
       <Link to="/" className="landing-logo">
  Nex<span>Hire</span>
</Link> 

        <button
          className="mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={`landing-nav-links ${menuOpen ? "show-menu" : ""}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#categories" onClick={() => setMenuOpen(false)}>Explore Jobs</a>
          <a href="#opportunities" onClick={() => setMenuOpen(false)}>Opportunities</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
        </nav>

        <div className="landing-nav-actions">
          <Link to="/login" className="landing-login">Sign In</Link>
          <Link to="/register" className="landing-register">
            Create Account <ArrowRight size={16} />
          </Link>
        </div>
      </header>

      {/* HERO */}
      <section className="landing-hero" id="home">
        <div className="hero-glow hero-glow-one"></div>
        <div className="hero-glow hero-glow-two"></div>

        <div className="hero-content">
          <div className="hero-label">
            <Sparkles size={15} /> YOUR NEXT CAREER CHAPTER STARTS HERE
          </div>

          <h1>
            Discover work that
            <span> moves you forward.</span>
          </h1>

          <p>
            Find meaningful opportunities, connect with employers,
            and take control of your professional journey with NexHire.
          </p>

          <form className="hero-search" onSubmit={searchJobs}>
            <div className="search-field">
              <Search size={20} />
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Job title, skill or keyword"
              />
            </div>

            <div className="search-divider"></div>

            <div className="search-field">
              <MapPin size={20} />
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City or location"
              />
            </div>

            <button type="submit">
              Search Jobs <ArrowRight size={17} />
            </button>
          </form>

          <div className="hero-trending">
            <span>Popular searches:</span>
            {["Developer", "Designer", "Marketing", "Internship"].map(item => (
              <button
                key={item}
                onClick={() => {
                  setKeyword(item);
                  navigate(`/seeker/jobs?search=${encodeURIComponent(item)}`);
                }}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="hero-side">
          <div className="hero-feature-card">
            <div className="hero-feature-top">
              <div className="hero-feature-icon">
                <BriefcaseBusiness size={28} />
              </div>
              <span className="live-indicator">Explore</span>
            </div>
            <h3>Your next opportunity is closer than you think.</h3>
            <p>Search. Apply. Grow. Your journey starts with one step.</p>
            <div className="hero-feature-bottom">
              <span>Find your direction</span>
              <TrendingUp size={22} />
            </div>
          </div>

          <div className="floating-card floating-card-one">
            <CheckCircle2 size={19} />
            <span>Simple applications</span>
          </div>

          <div className="floating-card floating-card-two">
            <Users size={19} />
            <span>Connect with employers</span>
          </div>
        </div>
      </section>

      {/* INTRO STRIP */}
      <section className="landing-strip">
        <div><Search /><span>Discover opportunities</span></div>
        <div><UserRound /><span>Build your profile</span></div>
        <div><CalendarCheck /><span>Track applications</span></div>
        <div><Building2 /><span>Connect with employers</span></div>
      </section>

      {/* CATEGORIES */}
      <section className="landing-section categories-section" id="categories">
        <div className="section-heading">
          <span className="section-kicker">EXPLORE CAREER PATHS</span>
          <h2>Find opportunities in your field</h2>
          <p>Explore popular categories and discover where your skills can take you.</p>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <button
              className="category-card"
              key={category.name}
              onClick={() =>
                navigate(`/seeker/jobs?category=${encodeURIComponent(category.name)}`)
              }
            >
              <div className="category-icon">{category.icon}</div>
              <h3>{category.name}</h3>
              <p>{category.description}</p>
              <span>Explore jobs <ArrowRight size={15} /></span>
            </button>
          ))}
        </div>
      </section>

      {/* OPPORTUNITIES */}
      <section className="landing-section opportunities-section" id="opportunities">
        <div className="opportunities-heading">
          <div className="section-heading left-heading">
            <span className="section-kicker">CAREER POSSIBILITIES</span>
            <h2>Explore roles worth discovering.</h2>
            <p>Start exploring career paths that match your interests.</p>
          </div>
          <Link to="/seeker/jobs" className="view-all-link">
            Browse All Jobs <ArrowRight size={17} />
          </Link>
        </div>

        <div className="opportunity-grid">
          {opportunities.map((job) => (
            <div className="opportunity-card" key={job.title}>
              <div className="opportunity-card-top">
                <div className="opportunity-icon">{job.icon}</div>
                <span>{job.type}</span>
              </div>
              <h3>{job.title}</h3>
              <p>{job.description}</p>
              <Link to="/seeker/jobs">
                Explore opportunities <ArrowRight size={16} />
              </Link>
            </div>
          ))}
        </div>
        <p className="opportunity-note">
          These are career examples, not live job listings.
        </p>
      </section>

      {/* TWO USER TYPES */}
      <section className="landing-section journey-section">
        <div className="section-heading">
          <span className="section-kicker">ONE PLATFORM, TWO JOURNEYS</span>
          <h2>What brings you to NexHire?</h2>
          <p>Whether you're looking for your next role or your next great hire, we've got you covered.</p>
        </div>

        <div className="journey-grid">
          <div className="journey-card seeker-card">
            <div className="journey-icon"><UserRound size={28} /></div>
            <span>FOR JOB SEEKERS</span>
            <h3>Your next opportunity starts here.</h3>
            <p>
              Discover jobs, upload your resume, submit applications
              and follow your career journey.
            </p>
            <Link to="/register">
              Create Seeker Account <ArrowRight size={17} />
            </Link>
          </div>

          <div className="journey-card recruiter-card">
            <div className="journey-icon"><Building2 size={28} /></div>
            <span>FOR RECRUITERS</span>
            <h3>Find the right talent.</h3>
            <p>
              Post job openings, manage applications, shortlist candidates
              and schedule interviews.
            </p>
            <Link to="/register">
              Create Recruiter Account <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="landing-section steps-section" id="how-it-works">
        <div className="section-heading">
          <span className="section-kicker">GETTING STARTED</span>
          <h2>Your journey, made simpler.</h2>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <span className="step-number">01</span>
            <Search size={28} />
            <h3>Discover</h3>
            <p>Explore available opportunities that interest you.</p>
          </div>
          <div className="step-card">
            <span className="step-number">02</span>
            <FileText size={28} />
            <h3>Apply</h3>
            <p>Create your profile and submit your applications.</p>
          </div>
          <div className="step-card">
            <span className="step-number">03</span>
            <TrendingUp size={28} />
            <h3>Grow</h3>
            <p>Track your progress and move towards your goals.</p>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="landing-cta">
        <div>
          <span>YOUR FUTURE STARTS WITH A STEP</span>
          <h2>Ready to make your next move?</h2>
          <p>Create your NexHire account and start exploring today.</p>
        </div>
        <Link to="/register">
          Get Started <ArrowRight size={18} />
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="landing-footer" id="about">
        <div className="footer-main">
          <div className="footer-brand">
            <Link to="/" className="landing-logo footer-logo">
              Nex<span>Hire</span>
            </Link>
            <p>
              Connecting talent with opportunity.
              Making recruitment simpler, smarter and more accessible.
            </p>
          </div>

          <div className="footer-column">
            <h4>Explore</h4>
            <Link to="/seeker/jobs">Find Jobs</Link>
            <a href="#categories">Job Categories</a>
            <a href="#opportunities">Career Opportunities</a>
          </div>

          <div className="footer-column">
            <h4>Get Started</h4>
            <Link to="/login">Sign In</Link>
            <Link to="/register">Create Account</Link>
          </div>

          <div className="footer-column">
            <h4>Platform</h4>
            <a href="#about">About NexHire</a>
            <a href="#how-it-works">How It Works</a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 NexHire. All rights reserved.</span>
          <span>Built to connect talent and opportunity.</span>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
