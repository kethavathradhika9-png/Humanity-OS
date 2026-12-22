import React from 'react';
import { ArrowRight, Check, Menu, X } from 'lucide-react';
import type { GraphEdge, GraphNode } from '../types/humanity';
import { ImageWithFallback } from './ImageWithFallback';
import { PotentialGraphCanvas } from './PotentialGraphCanvas';

interface LandingPageProps {
  onStartJourney: () => void;
  onExploreEcosystem: () => void;
  onSignIn: () => void;
}

const PREVIEW_NODES: GraphNode[] = [
  {
    id: 'p_student',
    type: 'person',
    label: 'You (Builder)',
    summary: 'Software student with web prototyping skills, clear sustainability goals, and limited funding.',
    isUserOwned: true,
    visibility: 'private',
  },
  {
    id: 'p_ananya',
    type: 'person',
    label: 'Supply Chain Partner',
    summary: 'Hospitality coordinator with food-safety experience and direct access to local restaurant kitchens.',
  },
  {
    id: 's_web',
    type: 'skill',
    label: 'Web Prototyping',
    summary: 'Capability to build simple coordination interfaces quickly using open tools.',
  },
  {
    id: 's_logistics',
    type: 'skill',
    label: 'Supply Chain & Safety',
    summary: 'Missing capability needed to ensure safe surplus food holding and evening pickup timing.',
  },
  {
    id: 'i_food',
    type: 'idea',
    label: 'Surplus Meal Bridge',
    summary: 'Lightweight matching workflow between campus messes and verified local shelters.',
    visibility: 'private',
  },
  {
    id: 'pr_waste',
    type: 'problem',
    label: 'Daily Food Waste',
    summary: 'Edible surplus discarded nightly due to lack of rapid coordination channels.',
  },
  {
    id: 'r_osm',
    type: 'resource',
    label: 'OpenStreetMap Data',
    summary: 'Free public mapping infrastructure to locate shelters within safe bicycle radius.',
  },
  {
    id: 'o_solve',
    type: 'opportunity',
    label: 'MIT Solve Challenge',
    summary: 'Open social innovation program aligned with sustainable food systems.',
  },
];

const PREVIEW_EDGES: GraphEdge[] = [
  { id: 'e1', from: 'p_student', to: 's_web', relationship: 'Offers capability' },
  { id: 'e2', from: 'p_student', to: 'i_food', relationship: 'Initiated idea' },
  { id: 'e3', from: 'i_food', to: 'pr_waste', relationship: 'Addresses problem' },
  { id: 'e4', from: 'p_student', to: 'p_ananya', relationship: 'Complementary match', complementary: true },
  { id: 'e5', from: 'p_ananya', to: 's_logistics', relationship: 'Brings missing skill', complementary: true },
  { id: 'e6', from: 's_logistics', to: 'i_food', relationship: 'Unblocks pilot', complementary: true },
  { id: 'e7', from: 'r_osm', to: 'i_food', relationship: 'Free public resource' },
  { id: 'e8', from: 'i_food', to: 'o_solve', relationship: 'Relevant official program' },
];

const FLOW_STAGES = [
  { num: '01', title: 'Human Potential', desc: 'Map skills, lived knowledge, resources, and personal goals without ranking human worth.' },
  { num: '02', title: 'Problem Discovery', desc: 'Surface grounded problems faced by campuses, farmers, nonprofits, and communities.' },
  { num: '03', title: 'Opportunity Intelligence', desc: 'Connect official scholarships, open-source programs, research labs, and grants.' },
  { num: '04', title: 'Intelligent Matching', desc: 'Find complementary collaborators who bring exactly the capability you lack.' },
  { num: '05', title: 'Collaboration', desc: 'Form teams, send structured invitations, and coordinate inside project workspaces.' },
  { num: '06', title: 'Execution', desc: 'Convert ideas into realistic milestones, tasks, dependencies, and blocker checks.' },
  { num: '07', title: 'Measurable Impact', desc: 'Track outcomes while separating self-reported records from verified evidence.' },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartJourney,
  onExploreEcosystem,
  onSignIn,
}) => {
  const [menuOpen, setMenuOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#0B1220]">
      {/* Strictly 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/92 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-extrabold tracking-tight text-[#0B1220] whitespace-nowrap shrink-0"
          >
            HUMANITY OS
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600" aria-label="Primary navigation">
            <a href="#problem" className="hover:text-[#0B1220] transition-colors whitespace-nowrap shrink-0">Problem</a>
            <a href="#vision" className="hover:text-[#0B1220] transition-colors whitespace-nowrap shrink-0">Vision</a>
            <a href="#ecosystem" className="hover:text-[#0B1220] transition-colors whitespace-nowrap shrink-0">Ecosystem</a>
            <a href="#graph" className="hover:text-[#0B1220] transition-colors whitespace-nowrap shrink-0">Potential Graph</a>
            <a href="#free-access" className="hover:text-[#0B1220] transition-colors whitespace-nowrap shrink-0">Free Access</a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onStartJourney}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 bg-[#0B1220] hover:bg-[#131E35] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Start Your Journey
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 text-[#0B1220] rounded-lg hover:bg-slate-200/70"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-5 py-4 space-y-3">
            <a href="#problem" onClick={() => setMenuOpen(false)} className="block text-sm font-medium text-slate-700 py-1">Problem</a>
            <a href="#vision" onClick={() => setMenuOpen(false)} className="block text-sm font-medium text-slate-700 py-1">Vision</a>
            <a href="#ecosystem" onClick={() => setMenuOpen(false)} className="block text-sm font-medium text-slate-700 py-1">Ecosystem</a>
            <a href="#graph" onClick={() => setMenuOpen(false)} className="block text-sm font-medium text-slate-700 py-1">Potential Graph</a>
            <a href="#free-access" onClick={() => setMenuOpen(false)} className="block text-sm font-medium text-slate-700 py-1">Free Access</a>
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onStartJourney();
                }}
                className="w-full py-2.5 bg-[#0B1220] text-white text-sm font-semibold rounded-lg"
              >
                Start Your Journey
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onSignIn();
                }}
                className="w-full py-2.5 border border-slate-300 text-[#0B1220] text-sm font-medium rounded-lg"
              >
                Sign In
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="top" className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-16 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#0D9488] mb-5">
              SNIST, Hyderabad · Free Public Infrastructure
            </p>
            <h1 className="font-display text-[clamp(2.35rem,4.5vw,3.9rem)] font-bold tracking-[-0.03em] leading-[1.06] text-[#0B1220]">
              The world is full of potential. Let’s connect it.
            </h1>
            <p className="mt-6 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Discover opportunities. Connect human capabilities. Solve meaningful problems. Turn possibilities into reality — with zero subscriptions or paywalls.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onStartJourney}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
              >
                <span>Start Your Journey</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onExploreEcosystem}
                className="inline-flex items-center gap-2 px-6 py-3 border border-slate-300 bg-white hover:bg-slate-50 text-[#0B1220] text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
              >
                Explore the Ecosystem
              </button>
            </div>
            <p className="mt-6 text-xs text-slate-500">
              Your circumstances should not define the limits of your potential.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] sm:min-h-[380px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <ImageWithFallback
                src="/src/assets/images/hero_potential_network_1797942779540.jpg"
                alt="Students collaborating in a sunlit modern innovation studio"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Clean horizontal 4-column foundation strip */}
        <div className="mt-14 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="font-mono tabular-nums text-2xl font-semibold text-[#0B1220]">6</div>
            <p className="text-sm text-slate-600 mt-1">Connected graph elements linking people to opportunities</p>
          </div>
          <div>
            <div className="font-mono tabular-nums text-2xl font-semibold text-[#0B1220]">10</div>
            <p className="text-sm text-slate-600 mt-1">Analytical instruments inside Humanity Lab</p>
          </div>
          <div>
            <div className="font-mono tabular-nums text-2xl font-semibold text-[#0B1220]">$0</div>
            <p className="text-sm text-slate-600 mt-1">Permanent free access for students and citizens</p>
          </div>
          <div>
            <div className="font-mono tabular-nums text-2xl font-semibold text-[#0B1220]">100%</div>
            <p className="text-sm text-slate-600 mt-1">Private ideas stay private by default under user control</p>
          </div>
        </div>
      </section>

      {/* 1. The Global Problem */}
      <section id="problem" className="bg-[#0B1220] text-white py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-teal-300 mb-3">01. The global problem</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              The world does not lack talent or ideas. It lacks connection.
            </h2>
            <p className="mt-5 text-slate-300 leading-relaxed">
              Most capable people never fail from lack of effort. They stall because the exact collaborator, open resource, problem context, or opportunity remains invisible across fragmented networks.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8 border-t border-white/10 pt-10">
            {[
              { title: 'Student with an idea', text: 'Understands a campus problem deeply, yet has no software partner or prototyping bench to test it.' },
              { title: 'Farmer with a field constraint', text: 'Faces rising irrigation cost and unpredictable weather, yet has no bridge to affordable open hardware teams.' },
              { title: 'Nonprofit with a mission', text: 'Knows the community trust network inside out, yet struggles to recruit volunteer data analysts or developers.' },
              { title: 'Self-taught learner', text: 'Builds genuine skills through free courses, yet misses scholarships, fellowships, and open-source entry points.' },
              { title: 'Researcher seeking impact', text: 'Publishes open findings that rarely reach the builders or local institutions able to pilot them.' },
              { title: 'Entrepreneur with resources', text: 'Can host pilots and feedback loops, yet needs principled collaborators who bring missing technical depth.' },
            ].map((item) => (
              <div key={item.title} className="pb-6 border-b border-white/10">
                <h3 className="text-base font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Our Vision & Origin */}
      <section id="vision" className="max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-5">
            <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <ImageWithFallback
                src="/src/assets/images/campus_origin_twilight_1797942781147.jpg"
                alt="Contemporary university engineering courtyard at twilight"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#2563EB] mb-3">02. Our vision</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1220] leading-tight">
              A student-led global infrastructure originating from SNIST, Hyderabad.
            </h2>
            <p className="mt-5 text-slate-600 leading-relaxed max-w-2xl">
              Humanity OS started with a simple conviction inside Sreenidhi Institute of Science and Technology: human potential should never depend on institutional prestige, geography, or ability to pay for gated platforms.
            </p>
            <p className="mt-4 text-slate-600 leading-relaxed max-w-2xl">
              Rather than building another social feed chasing attention, we are engineering a structured relationship graph that moves people steadily from curiosity to verified real-world outcomes.
            </p>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-slate-200">
              <div>
                <h3 className="text-sm font-semibold text-[#0B1220]">No human-worth rankings</h3>
                <p className="text-sm text-slate-600 mt-1">
                  We track transparent pathway readiness and concrete project progress — never assigning scores to a person’s value.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#0B1220]">Evidence over hype</h3>
                <p className="text-sm text-slate-600 mt-1">
                  AI reports separate testable assumptions from verified context. Impact logs separate self-reports from independent verification.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. How Humanity OS Works */}
      <section className="border-y border-slate-200 bg-white py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#0D9488] mb-3">03. How Humanity OS works</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1220]">
              From untapped capability to measurable outcome.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8">
            {FLOW_STAGES.map((stage) => (
              <div key={stage.num} className="pt-5 border-t border-slate-200">
                <span className="font-mono text-xs text-slate-500">{stage.num}</span>
                <h3 className="text-base font-bold text-[#0B1220] mt-2">{stage.title}</h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{stage.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Explore the Ecosystem (Asymmetric Bento) */}
      <section id="ecosystem" className="max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#2563EB] mb-3">04. Explore the ecosystem</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1220]">
              Twelve interconnected modules built to work together.
            </h2>
          </div>
          <button
            type="button"
            onClick={onExploreEcosystem}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
          >
            <span>Enter live workspace</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl p-7">
            <div className="text-xs text-slate-500 mb-2">Core workspace · Gemini AI enabled</div>
            <h3 className="text-xl font-bold text-[#0B1220]">Idea to Reality Engine</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-xl">
              Describe any rough concept and generate a structured Idea Reality Report covering problem framing, existing alternatives, technical and social feasibility, missing resources, prototype recommendations, collaborator roles, and assumptions requiring field validation.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-7">
            <div className="text-xs text-slate-500 mb-2">Complementary discovery</div>
            <h3 className="text-xl font-bold text-[#0B1220]">Human Matching Engine</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Matches you with people who contribute capabilities you lack — not just clones of your own profile.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-7">
            <div className="text-xs text-slate-500 mb-2">Official sources only</div>
            <h3 className="text-xl font-bold text-[#0B1220]">Opportunity Radar</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Scholarships, fellowships, open-source programs, research internships, and grants linked directly to official pages.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-7">
            <div className="text-xs text-slate-500 mb-2">Zero fluff execution</div>
            <h3 className="text-xl font-bold text-[#0B1220]">Execution Engine</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Concrete milestones, task dependencies, blocker risks, weekly progress notes, and completion history.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-7">
            <div className="text-xs text-slate-500 mb-2">10 research instruments</div>
            <h3 className="text-xl font-bold text-[#0B1220]">Humanity Lab</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              What If Engine, Missing Piece Detector, Resource Bridge, First Result Accelerator, and transparent Impact Prediction.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Discover Human Potential — Live Interactive Graph */}
      <section id="graph" className="bg-white border-y border-slate-200 py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-medium text-[#0D9488] mb-3">05. The Human Potential Graph</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1220]">
              Mapping relationships between six fundamental elements.
            </h2>
            <p className="mt-4 text-slate-600 leading-relaxed">
              Explore how a single student idea connects automatically to complementary partners, missing skills, free public datasets, real community problems, and verified opportunity programs.
            </p>
          </div>

          <PotentialGraphCanvas nodes={PREVIEW_NODES} edges={PREVIEW_EDGES} height={420} />
        </div>
      </section>

      {/* 6. Solve Real-World Challenges */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#2563EB] mb-3">06. Solve real-world challenges</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1220]">
              Ground technology in problems that actually matter.
            </h2>
            <p className="mt-5 text-slate-600 leading-relaxed">
              Through the Global Problem Exchange, communities, nonprofits, educators, and campuses submit real constraints across food waste, water scarcity, accessibility, rural education, healthcare access, and civic infrastructure.
            </p>
            <div className="mt-6 space-y-3">
              {[
                'Submit structured problems with real budget and infrastructure constraints',
                'Propose practical solutions and collaborate on open implementation notes',
                'Track outcomes honestly, separating self-reported work from verified impact',
              ].map((line) => (
                <div key={line} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <ImageWithFallback
                src="/src/assets/images/global_problem_exchange_1797942781326.jpg"
                alt="Engineer and farmer inspecting a solar-powered soil sensor in a field"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 7. Build Together */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <ImageWithFallback
                src="/src/assets/images/collaborative_studio_1797942781711.jpg"
                alt="Sunlit interdisciplinary engineering workshop and research commons"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#0D9488] mb-3">07. Build together</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1220]">
              Complementary teams outperform identical resumés.
            </h2>
            <p className="mt-5 text-slate-600 leading-relaxed">
              Conventional networks group similar titles together. Humanity OS flips that logic: it looks for people whose strengths close your exact gap, while your skills close theirs.
            </p>
            <p className="mt-4 text-sm text-slate-600 leading-relaxed border-t border-slate-200 pt-5">
              Example from the graph: a student with programming ability and no funding connects with a hospitality coordinator who knows local kitchens and food-safety handling — turning an isolated idea into a testable local pilot.
            </p>
          </div>
        </div>
      </section>

      {/* 8. Commitment to Free Access */}
      <section id="free-access" className="bg-[#0B1220] text-white py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-teal-300 mb-3">08. Commitment to free access</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              Never paywalled. Never sold.
            </h2>
            <p className="mt-4 text-slate-300 leading-relaxed">
              Our ambition is not to extract money from human potential. Essential features on Humanity OS remain free for ordinary learners, builders, and communities.
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8 lg:pl-8">
            <div className="border-t border-white/15 pt-5">
              <h3 className="text-sm font-semibold text-white">Strictly prohibited</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-300">
                <li>Paid memberships or premium tiers</li>
                <li>Paywalled opportunity discovery</li>
                <li>Paid ranking or visibility boosts</li>
                <li>Selling personal data or user graphs</li>
              </ul>
            </div>
            <div className="border-t border-white/15 pt-5">
              <h3 className="text-sm font-semibold text-white">Ethical sustainability model</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-300">
                <li>Institutional & public research grants</li>
                <li>University & academic partnerships</li>
                <li>Transparent CSR & philanthropic backing</li>
                <li>Non-influencing voluntary sponsorships</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Join the Movement */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#2563EB] mb-3">09. Join the movement</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1220]">
            Map your potential and build your first measurable outcome.
          </h2>
          <p className="mt-4 text-slate-600 leading-relaxed">
            No fabricated user counters. No paid upgrades. Explore publicly right away or create your private workspace to start connecting ideas, resources, and collaborators.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={onStartJourney}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold rounded-lg transition-colors"
            >
              <span>Start Your Journey</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-2 px-6 py-3 border border-slate-300 bg-white hover:bg-slate-50 text-[#0B1220] text-sm font-semibold rounded-lg transition-colors"
            >
              Sign In to Existing Workspace
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white py-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <span className="font-display font-bold text-[#0B1220]">HUMANITY OS</span>
            <span className="mx-2">·</span>
            <span>Your Potential Deserves a Path.</span>
            <span className="mx-2">·</span>
            <span>Originating from SNIST, Hyderabad</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#problem" className="hover:text-[#0B1220]">Problem</a>
            <a href="#graph" className="hover:text-[#0B1220]">Potential Graph</a>
            <a href="#free-access" className="hover:text-[#0B1220]">Free Access Charter</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
