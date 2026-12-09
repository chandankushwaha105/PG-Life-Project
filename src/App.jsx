import { useEffect, useState } from 'react';
import { getPGs, getPGById } from './services/pgService.js';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import './App.css';

const favoriteStorageKey = (userId) => `pglife-favorites-${userId || 'guest'}`;

const listings = [
  { id: 1, name: 'The Nest House', area: 'Koramangala, Bengaluru', type: 'Co-living', gender: 'unisex', price: '₹12,500', rating: '4.8', image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80', tag: 'Popular' },
  { id: 2, name: 'Urban Hive Living', area: 'Hitech City, Hyderabad', type: 'Private rooms', gender: 'boys', price: '₹10,800', rating: '4.7', image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80', tag: 'Best value' },
  { id: 3, name: 'Casa Bloom', area: 'Andheri East, Mumbai', type: 'Premium PG', gender: 'girls', price: '₹16,500', rating: '4.9', image: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=900&q=80', tag: 'New' },
];

function Icon({ name, size = 20 }) {
  const paths = { search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></>, location: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>, heart: <path d="M20.8 8.7c0 5.1-8.8 10-8.8 10S3.2 13.8 3.2 8.7A4.7 4.7 0 0 1 12 6.2a4.7 4.7 0 0 1 8.8 2.5Z" />, arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>, menu: <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></> };
  return <svg aria-hidden="true" className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function AuthActions() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  return isAuthenticated ? <><Link className="auth-user-link" to="/dashboard">Hi, {user.fullName.split(' ')[0]}</Link><button className="login-button logout-button" type="button" onClick={() => { logout(); navigate('/'); }}>Log out</button></> : <><Link className="auth-nav-link" to="/login">Log in</Link><Link className="login-button" to="/signup">Sign up</Link></>;
}

function HomePage() {
  const [saved, setSaved] = useState([]);
  const [mobileMenu, setMobileMenu] = useState(false);
  const navigate = useNavigate();
  const submitSearch = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const params = new URLSearchParams();
    ['location', 'budget', 'gender'].forEach((key) => { const value = String(data.get(key) || '').trim(); if (value) params.set(key, value); });
    navigate(`/explore${params.size ? `?${params}` : ''}`);
  };
  const chooseCity = (city) => navigate(`/explore?${new URLSearchParams({ location: city })}`);
  const toggleSaved = (id) => setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const cities = [['Bengaluru', 'Tech hubs & leafy streets', 'photo-1596176530529-78163a4f7af2'], ['Mumbai', 'Big city, coastal calm', 'photo-1570168007204-dfb528c6958f'], ['Hyderabad', 'Culture meets career', 'photo-1572445271230-a78b5944a659'], ['Pune', 'Your next chapter starts here', 'photo-1595658658481-d53d3f999875']];
  const facilities = [['?', 'Move-in ready rooms', 'Thoughtfully furnished spaces, ready when you are.'], ['?', 'Safety that comes first', 'Verified properties and secure access for peace of mind.'], ['?', 'Everyday essentials', 'Wi-Fi, housekeeping, and the comforts that matter.'], ['?', 'A community to call yours', 'Meet good people and feel at home from day one.']];
  const testimonials = [['?Finding a clean, safe place near work used to feel impossible. PG LIFE made it easy.?', 'Aarav K.', 'Bengaluru resident'], ['?I moved cities for college and found a lovely community in my first week.?', 'Meera S.', 'Pune resident'], ['?The photos matched the place, and the support team was there at every step.?', 'Rohan M.', 'Hyderabad resident']];
  return <div className="app-shell">
    <header className="site-header"><Link className="brand" to="/" aria-label="PG LIFE home"><span className="brand-mark">P</span><span>PG <em>LIFE</em></span></Link><button className="menu-button" type="button" aria-label="Toggle menu" aria-expanded={mobileMenu} onClick={() => setMobileMenu(!mobileMenu)}><Icon name="menu" /></button><nav className={mobileMenu ? 'main-nav is-open' : 'main-nav'}><Link to="/explore" onClick={() => setMobileMenu(false)}>Find a stay</Link><Link to="/about" onClick={() => setMobileMenu(false)}>About</Link><Link to="/contact" onClick={() => setMobileMenu(false)}>Contact</Link><a href="#why-us" onClick={() => setMobileMenu(false)}>Why PG LIFE</a><a href="#list-property" onClick={() => setMobileMenu(false)}>List your property</a><AuthActions /></nav></header>
    <main id="top">
      <section className="hero-section"><div className="hero-copy"><p className="eyebrow">A better way to live together</p><h1>Find Your Perfect PG, <span>Feel At Home</span></h1><p className="hero-description">Discover thoughtfully selected PGs and co-living spaces for your next chapter. Safe, comfortable, and ready for you.</p><form className="search-card" onSubmit={submitSearch}><div className="search-field"><Icon name="location" size={21} /><div className="search-control"><label htmlFor="location">City or neighbourhood</label><input id="location" name="location" placeholder="Where do you want to live?" /></div></div><div className="filter-field"><label htmlFor="budget">Monthly budget</label><select id="budget" name="budget" defaultValue=""><option value="">Any budget</option><option value="under-10000">Under ?10,000</option><option value="10000-15000">?10,000 ? ?15,000</option><option value="15000-25000">?15,000 ? ?25,000</option><option value="above-25000">Above ?25,000</option></select></div><div className="filter-field"><label htmlFor="gender">I'm looking for</label><select id="gender" name="gender" defaultValue=""><option value="">Any type</option><option value="boys">Boys PG</option><option value="girls">Girls PG</option><option value="unisex">Unisex PG</option></select></div><button className="search-button" type="submit"><Icon name="search" size={19} /> Search</button></form><div className="trust-row"><div className="avatars"><span>AK</span><span>RS</span><span>MJ</span></div><p><strong>12,000+</strong> happy residents already call PG LIFE home</p></div></div><div className="hero-visual"><div className="hero-photo"><img src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85" alt="Bright, modern living room" /></div><div className="floating-note"><span className="note-icon">?</span><div><strong>Thoughtfully selected</strong><small>Quality spaces, verified for you</small></div></div><div className="hero-stamp"><strong>4.9</strong><span>average rating</span></div></div></section>
      <section className="stats-strip" aria-label="PG LIFE statistics"><div><strong>50+</strong><span>cities across India</span></div><div><strong>8,000+</strong><span>verified properties</span></div><div><strong>24/7</strong><span>resident support</span></div><div><strong>4.8/5</strong><span>resident rating</span></div></section>
      <section className="content-section" id="featured"><div className="section-heading"><div><p className="eyebrow">Handpicked for you</p><h2>Featured PGs</h2></div><Link className="text-link" to="/explore">Explore all stays <Icon name="arrow" size={17} /></Link></div><div className="listing-grid">{listings.map((listing) => <article className="listing-card" key={listing.id}><div className="listing-image"><img src={listing.image} alt={`${listing.name} interior`} /><span className="listing-tag">{listing.tag}</span><button className={saved.includes(listing.id) ? 'save-button saved' : 'save-button'} type="button" aria-label={`${saved.includes(listing.id) ? 'Unsave' : 'Save'} ${listing.name}`} aria-pressed={saved.includes(listing.id)} onClick={() => toggleSaved(listing.id)}><Icon name="heart" size={19} /></button></div><div className="listing-content"><div className="listing-title"><div><h3>{listing.name}</h3><p>{listing.area}</p></div><span className="rating">? {listing.rating}</span></div><div className="listing-meta"><span>{listing.type}</span><strong>from {listing.price}<small>/ month</small></strong></div></div></article>)}</div></section>
      <section className="cities-section content-section"><div className="section-heading"><div><p className="eyebrow">Find your corner of the world</p><h2>Popular cities</h2></div><p className="section-subtitle">Great stays in the places you want to be.</p></div><div className="city-grid">{cities.map(([city, description, photo]) => <button type="button" className="city-card" key={city} onClick={() => chooseCity(city)} style={{'--city-image': `url(https://images.unsplash.com/${photo}?auto=format&fit=crop&w=700&q=80)`}}><span>{city}</span><small>{description}</small><span className="city-arrow">?</span></button>)}</div></section>
      <section className="facilities-section content-section"><div className="section-heading"><div><p className="eyebrow">The little things, taken care of</p><h2>Feel at home from day one</h2></div></div><div className="facility-grid">{facilities.map(([icon, title, copy]) => <article className="facility-card" key={title}><span className="facility-icon">{icon}</span><h3>{title}</h3><p>{copy}</p></article>)}</div></section>
      <section className="testimonials-section content-section"><div className="section-heading"><div><p className="eyebrow">Kind words from our residents</p><h2>Home is better together</h2></div><span className="rating">????? <small>4.8/5 resident rating</small></span></div><div className="testimonial-grid">{testimonials.map(([quote, name, city]) => <article className="testimonial-card" key={name}><div className="testimonial-stars">5 / 5</div><blockquote>{quote}</blockquote><div className="testimonial-person"><span className="person-avatar">{name[0]}</span><div><strong>{name}</strong><small>{city}</small></div></div></article>)}</div></section>
      <section className="why-section" id="why-us"><div className="why-intro"><p className="eyebrow">The PG LIFE promise</p><h2>Why choose<br /><span>PG LIFE?</span></h2><p>Everything you need to feel at home, without the usual hassle.</p></div><div className="benefit-grid"><div className="benefit"><span className="benefit-number">01</span><h3>Verified spaces</h3><p>Every property is checked for quality, safety, and honest photos.</p></div><div className="benefit"><span className="benefit-number">02</span><h3>Move-in ready</h3><p>Furnished rooms, high-speed Wi-Fi, and essentials included.</p></div><div className="benefit"><span className="benefit-number">03</span><h3>People-first support</h3><p>Real people are here to help, from booking to move-in day.</p></div></div></section>
      <section className="owner-banner" id="list-property"><div><p className="eyebrow">Own a property?</p><h2>Turn your space into someone?s next home.</h2></div><a className="light-button" href="mailto:hello@pglife.example?subject=List%20my%20property">List your property <Icon name="arrow" size={17} /></a></section>
      <section className="final-cta"><div><p className="eyebrow">Your next chapter is waiting</p><h2>Ready to feel at home?</h2><p>Find a space that fits your life, your budget, and your city.</p></div><Link className="search-button" to="/explore">Explore PGs <Icon name="arrow" size={17} /></Link></section>
    </main><footer className="site-footer" id="footer"><Link className="brand" to="/"><span className="brand-mark">P</span><span>PG <em>LIFE</em></span></Link><p>Made for living, made for you.</p><nav className="footer-links" aria-label="Footer"><Link to="/about">About</Link><Link to="/contact">Contact</Link></nav><a href="mailto:hello@pglife.example">hello@pglife.example</a><span>2026 PG LIFE</span></footer>
  </div>;
}

function StaysPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [pgs, setPgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');
  const [retry, setRetry] = useState(0);
  const { user } = useAuth();
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem(favoriteStorageKey(user?.id)) || '[]'));
  const query = searchParams.get('q') || searchParams.get('location') || '';
  const budget = searchParams.get('budget') || '';
  const gender = searchParams.get('gender') || '';
  const ac = searchParams.get('ac') || '';
  const sort = searchParams.get('sort') || 'recommended';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const roomTypes = searchParams.getAll('room');
  const amenities = searchParams.getAll('amenity');
  const roomKey = roomTypes.join('|');
  const amenityKey = amenities.join('|');
  const updateFilter = (key, value, { resetPage = true } = {}) => {
    const next = new URLSearchParams(searchParams);
    if (key === 'room' || key === 'amenity') {
      const values = next.getAll(key);
      next.delete(key);
      const updated = values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
      updated.forEach((item) => next.append(key, item));
    } else if (value) next.set(key, value);
    else next.delete(key);
    if (resetPage) next.delete('page');
    setSearchParams(next);
  };
  const clearFilters = () => setSearchParams(new URLSearchParams());

  useEffect(() => {
    let active = true;
    // Reopen the loading state whenever URL-backed filters change.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError('');
    getPGs({ location: query, budget, gender, ac, roomTypes: roomKey ? roomKey.split('|') : [], amenities: amenityKey ? amenityKey.split('|') : [] })
      .then((result) => { if (active) { setPgs(result.data); setWarning(result.warning); } })
      .catch((reason) => { if (active) setError(reason?.message || 'We couldn?t load PGs. Please try again.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [query, budget, gender, ac, roomKey, amenityKey, retry]);

  const sorted = [...pgs].sort((a, b) => sort === 'price-asc' ? a.monthlyRent - b.monthlyRent : sort === 'price-desc' ? b.monthlyRent - a.monthlyRent : sort === 'rating' ? b.rating - a.rating : 0);
  const pageSize = 6;
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visiblePGs = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const availableAmenities = ['Wi-Fi', 'Meals', 'Laundry', 'CCTV', 'Housekeeping', 'Gym', 'Power backup', 'RO water'];
  const formatPrice = (amount) => `?${amount.toLocaleString('en-IN')}`;
  const toggleSaved = (id) => setSaved((current) => { const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id]; localStorage.setItem(favoriteStorageKey(user?.id), JSON.stringify(next)); return next; });

  return <div className="app-shell"><header className="site-header"><Link className="brand" to="/"><span className="brand-mark">P</span><span>PG <em>LIFE</em></span></Link><nav className="main-nav"><Link to="/">Home</Link><Link to="/about">About</Link><Link to="/contact">Contact</Link><a href="#filters">Filters</a><AuthActions /></nav></header><main className="stays-page explore-page"><div className="stays-heading"><div><p className="eyebrow">Find your next address</p><h1>Explore PGs for <span>your story.</span></h1><p>Compare verified stays across India and find your best fit.</p></div><div className="stays-count"><strong>{loading ? '?' : sorted.length}</strong><span>{loading ? 'loading stays' : sorted.length === 1 ? 'PG found' : 'PGs found'}</span></div></div>
    <div className="explore-layout"><aside className="filter-panel" id="filters"><div className="filter-panel-heading"><h2>Filters</h2><button type="button" onClick={clearFilters}>Clear all</button></div><label className="filter-label" htmlFor="pg-query">City or PG name</label><input className="filter-input" id="pg-query" value={query} onChange={(event) => { const next = new URLSearchParams(searchParams); next.delete('location'); if (event.target.value) next.set('q', event.target.value); else next.delete('q'); next.delete('page'); setSearchParams(next); }} placeholder="Try Lucknow or Green Nest" />
      <label className="filter-label" htmlFor="pg-budget">Monthly budget</label><select className="filter-input" id="pg-budget" value={budget} onChange={(event) => updateFilter('budget', event.target.value)}><option value="">Any budget</option><option value="under-10000">Under ?10,000</option><option value="10000-15000">?10,000 ? ?15,000</option><option value="15000-25000">?15,000 ? ?25,000</option><option value="above-25000">Above ?25,000</option></select>
      <fieldset className="filter-options"><legend>PG preference</legend>{[['boys','Boys'],['girls','Girls'],['unisex','Unisex']].map(([value,label])=><label key={value}><input type="radio" name="gender-filter" checked={gender===value} onChange={()=>updateFilter('gender',gender===value?'':value)} />{label}</label>)}<button className="subtle-clear" type="button" onClick={()=>updateFilter('gender','')}>Any</button></fieldset>
      <fieldset className="filter-options"><legend>Air conditioning</legend>{[['ac','AC'],['non-ac','Non-AC']].map(([value,label])=><label key={value}><input type="radio" name="ac-filter" checked={ac===value} onChange={()=>updateFilter('ac',value)} />{label}</label>)}<button className="subtle-clear" type="button" onClick={()=>updateFilter('ac','')}>Any</button></fieldset>
      <fieldset className="filter-options"><legend>Room sharing</legend>{['Single sharing','Double sharing','Triple sharing'].map((room)=><label key={room}><input type="checkbox" checked={roomTypes.includes(room)} onChange={()=>updateFilter('room',room)} />{room}</label>)}</fieldset>
      <fieldset className="filter-options amenity-filter"><legend>Amenities</legend>{availableAmenities.map((amenity)=><label key={amenity}><input type="checkbox" checked={amenities.includes(amenity)} onChange={()=>updateFilter('amenity',amenity)} />{amenity}</label>)}</fieldset>
    </aside><section className="results-panel" aria-live="polite"><div className="results-toolbar"><p>{loading ? 'Finding matching stays?' : `Showing ${sorted.length ? (currentPage-1)*pageSize+1 : 0}?${Math.min(currentPage*pageSize, sorted.length)} of ${sorted.length} PGs`}</p><label htmlFor="sort-pgs">Sort by <select id="sort-pgs" value={sort} onChange={(event)=>updateFilter('sort',event.target.value,{resetPage:false})}><option value="recommended">Recommended</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="rating">Highest rating</option></select></label></div>
      {warning && <p className="service-notice" role="status">{warning}</p>}{error ? <div className="empty-state" role="alert"><h2>We couldn?t load stays</h2><p>{error}</p><button type="button" onClick={()=>setRetry((value)=>value+1)}>Try again</button></div> : loading ? <div className="listing-grid skeleton-grid" aria-label="Loading PGs">{Array.from({length:6},(_,index)=><div className="listing-card skeleton-card" key={index}><div className="skeleton-image"/><div className="skeleton-lines"><i/><i/><i/></div></div>)}</div> : visiblePGs.length ? <div className="listing-grid">{visiblePGs.map((pg)=><article className="listing-card" key={pg.id}><div className="listing-image"><img src={pg.images[0]} alt={`${pg.name} interior`} /><span className="listing-tag">{pg.availableRooms} rooms available</span><button className={saved.includes(pg.id)?'save-button saved':'save-button'} type="button" aria-label={`${saved.includes(pg.id)?'Unsave':'Save'} ${pg.name}`} aria-pressed={saved.includes(pg.id)} onClick={()=>toggleSaved(pg.id)}><Icon name="heart" size={19}/></button></div><div className="listing-content"><div className="listing-title"><div><h3><Link to={`/pg/${pg.id}`}>{pg.name}</Link></h3><p>{pg.city} ? {pg.address}</p></div><span className="rating">{pg.rating} / 5<small> ({pg.reviews})</small></span></div><div className="pg-amenities">{pg.roomTypes.join(' ? ')}<br/>{pg.amenities.slice(0,3).join(' ? ')} ? {pg.AC?'AC':'Non-AC'}</div><div className="listing-meta"><span>{pg.genderPreference} ? {pg.foodAvailable?'food available':'self-cook'}</span><strong>{formatPrice(pg.monthlyRent)}<small>/ month</small></strong></div></div></article>)}</div> : <div className="empty-state"><h2>No PGs match these filters</h2><p>Try a different city or remove one or more filters.</p><button type="button" onClick={clearFilters}>Clear filters</button></div>}
      {!loading && !error && sorted.length>pageSize && <nav className="pagination" aria-label="PG pages"><button type="button" disabled={currentPage===1} onClick={()=>updateFilter('page',String(currentPage-1),{resetPage:false})}>? Previous</button><span>Page {currentPage} of {pageCount}</span><button type="button" disabled={currentPage===pageCount} onClick={()=>updateFilter('page',String(currentPage+1),{resetPage:false})}>Next ?</button></nav>}
    </section></div></main></div>;
}

function PGDetailsPage() {
  const { id } = useParams();
  const [pg, setPG] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [favorite, setFavorite] = useState(() => JSON.parse(localStorage.getItem(favoriteStorageKey(user?.id)) || '[]').includes(id));
  useEffect(() => {
    let active = true;
    // Reset loading while a different PG record is being fetched.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    Promise.all([getPGById(id), getPGs()]).then(([record, result]) => {
      if (active) { setPG(record); setSimilar(result.data.filter((item) => item.id !== id && item.city === record?.city).slice(0, 3)); }
    }).catch(() => { if (active) setPG(null); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);
  useEffect(() => {
    // Rehydrate this PG's favorite state when the route or signed-in user changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFavorite(JSON.parse(localStorage.getItem(favoriteStorageKey(user?.id)) || '[]').includes(id));
  }, [id,user?.id]);
  const toggleFavorite = () => {
    const key = favoriteStorageKey(user?.id);
    const favorites = JSON.parse(localStorage.getItem(key) || '[]');
    const updated = favorites.includes(id) ? favorites.filter((item) => item !== id) : [...favorites, id];
    localStorage.setItem(key, JSON.stringify(updated));
    setFavorite(updated.includes(id));
  };
  const formatPrice = (amount) => `INR ${Number(amount).toLocaleString('en-IN')}`;
  if (loading) return <div className="app-shell"><main className="loading-state details-loading" role="status"><span className="loading-spinner"/>Loading PG details...</main></div>;
  if (!pg) return <div className="app-shell"><header className="site-header"><Link className="brand" to="/"><span className="brand-mark">P</span><span>PG <em>LIFE</em></span></Link></header><main className="empty-state detail-missing"><h1>PG not found</h1><p>This listing may have been removed or the link is incorrect.</p><Link className="search-button" to="/explore">Browse PGs</Link></main></div>;
  return <div className="app-shell"><header className="site-header"><Link className="brand" to="/"><span className="brand-mark">P</span><span>PG <em>LIFE</em></span></Link><nav className="main-nav"><Link to="/explore">Explore PGs</Link><Link to="/">Home</Link></nav></header><main className="pg-detail-page"><Link className="back-link" to="/explore">Back to PGs</Link><div className="pg-gallery">{pg.images.map((image,index)=><img key={image} className={index===0?'pg-gallery-main':''} src={image} alt={`${pg.name} room ${index+1}`} />)}</div><section className="pg-detail-heading"><div><p className="eyebrow">{pg.city} | {pg.genderPreference} PG</p><h1>{pg.name}</h1><p>{pg.address}</p><div className="pg-rating">{pg.rating} / 5 <span>({pg.reviews} resident reviews)</span></div></div><button className={favorite?'favorite-action is-favorite':'favorite-action'} type="button" aria-pressed={favorite} onClick={toggleFavorite}><Icon name="heart" size={19}/>{favorite?'Saved':'Add to favorites'}</button></section><div className="pg-detail-layout"><div className="pg-detail-main"><section className="detail-info-block"><h2>About this PG</h2><p>{pg.description}</p></section><section className="detail-info-block"><h2>Room types</h2><div className="detail-chip-list">{pg.roomTypes.map((room)=><span key={room}>{room}</span>)}</div></section><section className="detail-info-block"><h2>Amenities</h2><div className="amenity-list">{pg.amenities.map((amenity)=><span key={amenity}>? {amenity}</span>)}<span>+ {pg.AC?'Air conditioning':'Non-AC rooms'}</span><span>+ {pg.foodAvailable?'Meals available':'Self-cooking allowed'}</span></div></section><section className="detail-info-block"><h2>Food & comfort</h2><p>{pg.foodAvailable?'Food is available at this property.':'Food is not provided; self-cooking arrangements are available.'} This property {pg.AC?'has air conditioning.':'does not have air conditioning.'}</p></section><section className="detail-info-block"><h2>House rules</h2><ul className="house-rules"><li>Residents and visitors must follow property security procedures.</li><li>Quiet hours are observed from 10:00 PM to 7:00 AM.</li><li>Keep shared spaces clean and respect other residents.</li><li>Confirm move-in timing and deposit terms with the property manager.</li></ul></section><section className="detail-info-block reviews-block"><h2>Reviews & ratings</h2><div className="review-summary"><strong>{pg.rating} / 5</strong><span>Based on {pg.reviews} resident reviews</span></div><div className="review-quotes"><article><div>5 / 5</div><p>The room was clean and comfortable, and the move-in process was smooth.</p><strong>Verified resident | {pg.city}</strong></article><article><div>5 / 5</div><p>Good location, helpful staff, and the amenities make everyday life easier.</p><strong>Verified resident | {pg.city}</strong></article></div></section></div><aside className="pg-booking-card"><p className="eyebrow">Monthly rent</p><strong>{formatPrice(pg.monthlyRent)}<small> / month</small></strong><div className="booking-facts"><span>Security deposit <b>{formatPrice(pg.securityDeposit)}</b></span><span>Available rooms <b>{pg.availableRooms}</b></span></div><Link className="booking-button book-link" to={`/booking/${pg.id}`}>Book Now <Icon name="arrow" size={17}/></Link><p className="response-note">No payment is collected at this step.</p></aside></div><section className="similar-section"><div className="section-heading"><div><p className="eyebrow">More places nearby</p><h2>Similar PGs in {pg.city}</h2></div></div>{similar.length?<div className="listing-grid">{similar.map((item)=><article className="listing-card" key={item.id}><Link className="similar-image-link" to={`/pg/${item.id}`}><div className="listing-image"><img src={item.images[0]} alt={`${item.name} interior`}/></div></Link><div className="listing-content"><div className="listing-title"><div><h3><Link to={`/pg/${item.id}`}>{item.name}</Link></h3><p>{item.address}</p></div><span className="rating">? {item.rating}</span></div><div className="listing-meta"><span>{item.availableRooms} rooms available</span><strong>{formatPrice(item.monthlyRent)}<small>/ month</small></strong></div></div></article>)}</div>:<p className="similar-empty">No other PGs in this city yet.</p>}</section></main></div>;
}

function BookingPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [pg, setPG] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(true);
  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  useEffect(() => {
    let active=true;
    // Reset loading when the selected booking PG changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    getPGById(id).then((record)=>{
      if (!active) return;
      setPG(record);
      if (record) {
        try {
          const bookings=JSON.parse(localStorage.getItem('pglife-bookings')||'[]');
          const existing=bookings.filter((item)=>item.pgId===record.id && item.userId===user.id).at(-1)||null;
          setBooking(existing);
          setShowForm(!existing);
        } catch { setBooking(null); setShowForm(true); }
      }
    }).catch(()=>{if(active)setPG(null);}).finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[id,user.id]);

  const submitBooking=(event)=>{
    event.preventDefault();
    setError('');
    const form=new FormData(event.currentTarget);
    const name=String(form.get('name')||'').trim();
    const email=String(form.get('email')||'').trim();
    const phone=String(form.get('phone')||'').trim();
    const roomType=String(form.get('roomType')||'');
    const checkInDate=String(form.get('checkInDate')||'');
    if(!name){setError('Enter your full name.');return;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){setError('Enter a valid email address.');return;}
    if(!/^[+]?[\d\s()-]{8,18}$/.test(phone)||phone.replace(/\D/g,'').length<8){setError('Enter a valid phone number.');return;}
    if(!pg.roomTypes.includes(roomType)){setError('Choose one of the available room types.');return;}
    if(!checkInDate||checkInDate<minDate){setError('Check-in date must be today or a future date.');return;}
    try {
      const records=JSON.parse(localStorage.getItem('pglife-bookings')||'[]');
      const bookingId=`PGL-${Date.now()}-${Math.random().toString(36).slice(2,8).toUpperCase()}`;
      const created={bookingId,pgId:pg.id,pgName:pg.name,city:pg.city,roomType,checkInDate,name,email,phone,userId:user.id,status:'Pending',createdAt:new Date().toISOString(),paymentMode:'Demo only'};
      localStorage.setItem('pglife-bookings',JSON.stringify([...records,created]));
      setBooking(created);
      setShowForm(false);
    } catch { setError('We could not save your booking on this device. Check local storage and try again.'); }
  };

  const cancelBooking=()=>{
    if(!booking)return;
    try {
      const records=JSON.parse(localStorage.getItem('pglife-bookings')||'[]');
      const updated=records.map((item)=>item.bookingId===booking.bookingId?{...item,status:'Cancelled',cancelledAt:new Date().toISOString()}:item);
      localStorage.setItem('pglife-bookings',JSON.stringify(updated));
      setBooking({...booking,status:'Cancelled',cancelledAt:new Date().toISOString()});
    } catch { setError('We could not update this booking. Please try again.'); }
  };
  if (loading) return <div className="app-shell"><main className="loading-state details-loading" role="status"><span className="loading-spinner"/>Loading booking details...</main></div>;
  if (!pg) return <div className="app-shell"><main className="empty-state detail-missing"><h1>PG not found</h1><p>We cannot start a booking for this listing.</p><Link to="/explore">Browse PGs</Link></main></div>;
  return <div className="app-shell"><header className="site-header"><Link className="brand" to="/"><span className="brand-mark">P</span><span>PG <em>LIFE</em></span></Link><nav className="main-nav"><Link to={`/pg/${pg.id}`}>Back to PG details</Link><AuthActions/></nav></header><main className="booking-page"><p className="eyebrow">Booking request</p><h1>{booking&&!showForm?'Your booking':'Book your stay'}</h1><div className="selected-pg-card"><img src={pg.images[0]} alt={`${pg.name} property`} /><div><strong>{pg.name}</strong><span>{pg.city} | {pg.address}</span><b>INR {pg.monthlyRent.toLocaleString('en-IN')} / month</b></div></div>
    {booking&&!showForm?<section className="booking-confirmation" role="status"><p className="eyebrow">Booking confirmation</p><h2>{booking.status==='Cancelled'?'Booking cancelled':'Booking request received'}</h2><p>Your booking for <strong>{booking.pgName}</strong> is <strong>{booking.status.toLowerCase()}</strong>.</p><dl><div><dt>Booking ID</dt><dd>{booking.bookingId}</dd></div><div><dt>Status</dt><dd><span className={`booking-status ${booking.status.toLowerCase()}`}>{booking.status}</span></dd></div><div><dt>Room type</dt><dd>{booking.roomType}</dd></div><div><dt>Check-in</dt><dd>{booking.checkInDate}</dd></div><div><dt>Name</dt><dd>{booking.name}</dd></div><div><dt>Email</dt><dd>{booking.email}</dd></div><div><dt>Phone</dt><dd>{booking.phone}</dd></div></dl><p className="demo-payment-note">Payments are demo-only. No payment has been collected.</p><div className="booking-confirm-actions">{booking.status!=='Cancelled'&&<button className="cancel-booking-button" type="button" onClick={cancelBooking}>Cancel booking</button>}{booking.status==='Cancelled'&&<button className="booking-button" type="button" onClick={()=>{setBooking(null);setShowForm(true);}}>Make another booking</button>}<Link to="/explore">Browse more PGs</Link></div>{error&&<p className="auth-message error-message" role="alert">{error}</p>}</section>:<form className="booking-form" onSubmit={submitBooking} noValidate><label>Selected PG<input value={`${pg.name} - ${pg.city}`} readOnly aria-label="Selected PG" /></label><label>Room type<select name="roomType" defaultValue={pg.roomTypes[0]} required>{pg.roomTypes.map((room)=><option value={room} key={room}>{room}</option>)}</select></label><label>Check-in date<input required name="checkInDate" type="date" min={minDate}/></label><label>Full name<input required name="name" autoComplete="name" defaultValue={user.fullName} placeholder="Your full name"/></label><label>Email<input required name="email" type="email" autoComplete="email" defaultValue={user.email} placeholder="you@example.com"/></label><label>Phone<input required name="phone" type="tel" autoComplete="tel" defaultValue={user.phone} placeholder="Your phone number"/></label>{error&&<p className="auth-message error-message" role="alert">{error}</p>}<button className="booking-button" type="submit">Confirm booking request</button><small>Demo booking only. Payments are not processed.</small></form>}</main></div>;
}

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  return isAuthenticated ? children : <Navigate to="/login" state={{ from: location }} replace />;
}

function AuthLayout({ title, subtitle, children }) {
  return <div className="app-shell auth-shell"><header className="site-header"><Link className="brand" to="/"><span className="brand-mark">P</span><span>PG <em>LIFE</em></span></Link><Link className="auth-nav-link" to="/explore">Explore PGs</Link></header><main className="auth-page"><p className="eyebrow">PG LIFE account</p><h1>{title}</h1><p className="auth-subtitle">{subtitle}</p><p className="demo-auth-note">Demo authentication. Your account is saved in this browser.</p>{children}</main></div>;
}

function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  if (isAuthenticated && !success) return <Navigate to="/account" replace />;
  const submit = async (event) => {
    event.preventDefault(); setError(''); setSuccess('');
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') || '').trim();
    const password = String(form.get('password') || '');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Enter a valid email address.'); return; }
    if (!password) { setError('Enter your password.'); return; }
    try { await login({ email, password }); setSuccess('Login successful. Redirecting...'); setTimeout(() => navigate(location.state?.from || '/dashboard', { replace: true }), 500); }
    catch (reason) { setError(reason.message || 'We could not log you in. Please try again.'); }
  };
  return <AuthLayout title="Welcome back" subtitle="Log in to continue with your PG LIFE booking."><form className="auth-form" onSubmit={submit} noValidate><label>Email<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label><label>Password<span className="password-field"><input name="password" type={showPassword?'text':'password'} autoComplete="current-password" placeholder="Your password" required /><button type="button" onClick={()=>setShowPassword(!showPassword)} aria-label={showPassword?'Hide password':'Show password'}>{showPassword?'Hide':'Show'}</button></span></label>{error&&<p className="auth-message error-message" role="alert">{error}</p>}{success&&<p className="auth-message success-message" role="status">{success}</p>}<button className="booking-button auth-submit" type="submit">Log in</button><p className="auth-switch">New to PG LIFE? <Link to="/signup">Create an account</Link></p></form></AuthLayout>;
}

function SignupPage() {
  const { signup, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  if (isAuthenticated && !success) return <Navigate to="/account" replace />;
  const submit = async (event) => {
    event.preventDefault(); setError(''); setSuccess('');
    const form = new FormData(event.currentTarget);
    const fullName = String(form.get('fullName') || '').trim();
    const email = String(form.get('email') || '').trim();
    const phone = String(form.get('phone') || '').trim();
    const password = String(form.get('password') || '');
    const confirmPassword = String(form.get('confirmPassword') || '');
    if (fullName.length < 2) { setError('Enter your full name.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Enter a valid email address.'); return; }
    if (!/^[+]?[\d\s()-]{8,18}$/.test(phone) || phone.replace(/\D/g,'').length < 8) { setError('Enter a valid phone number.'); return; }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) { setError('Use at least 8 characters with an uppercase letter, a lowercase letter, and a number.'); return; }
    if (password !== confirmPassword) { setError('Passwords do not match.'); return; }
    try { await signup({ fullName, email, phone, password }); setSuccess('Demo account created. Redirecting...'); setTimeout(() => navigate('/dashboard', { replace: true }), 500); }
    catch (reason) { setError(reason.message || 'We could not create your account. Please try again.'); }
  };
  return <AuthLayout title="Create your account" subtitle="A few details, then you?re ready to book."><form className="auth-form" onSubmit={submit} noValidate><label>Full name<input name="fullName" autoComplete="name" placeholder="Your full name" required /></label><label>Email<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label><label>Phone<input name="phone" type="tel" autoComplete="tel" placeholder="Your phone number" required /></label><label>Password<span className="password-field"><input name="password" type={showPassword?'text':'password'} autoComplete="new-password" placeholder="At least 8 characters" required /><button type="button" onClick={()=>setShowPassword(!showPassword)} aria-label={showPassword?'Hide password':'Show password'}>{showPassword?'Hide':'Show'}</button></span></label><label>Confirm password<span className="password-field"><input name="confirmPassword" type={showConfirm?'text':'password'} autoComplete="new-password" placeholder="Enter your password again" required /><button type="button" onClick={()=>setShowConfirm(!showConfirm)} aria-label={showConfirm?'Hide confirm password':'Show confirm password'}>{showConfirm?'Hide':'Show'}</button></span></label>{error&&<p className="auth-message error-message" role="alert">{error}</p>}{success&&<p className="auth-message success-message" role="status">{success}</p>}<button className="booking-button auth-submit" type="submit">Create account</button><p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p></form></AuthLayout>;
}

function DashboardPage() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [section, setSection] = useState('Overview');
  const [bookings, setBookings] = useState(() => { try { return JSON.parse(localStorage.getItem('pglife-bookings')||'[]').filter((item)=>item.userId===user.id); } catch { return []; } });
  const [favoriteIds, setFavoriteIds] = useState(() => { try { return JSON.parse(localStorage.getItem(favoriteStorageKey(user.id))||'[]'); } catch { return []; } });
  const [favoritePGs, setFavoritePGs] = useState([]);
  const [profile, setProfile] = useState({ fullName:user.fullName,email:user.email,phone:user.phone });
  const [profileError,setProfileError]=useState('');
  const [profileSuccess,setProfileSuccess]=useState('');
  const favoriteKey = favoriteIds.join('|');
  useEffect(()=>{let active=true;const ids=favoriteKey?favoriteKey.split('|'):[];Promise.all(ids.map((id)=>getPGById(id))).then((items)=>{if(active)setFavoritePGs(items.filter(Boolean));});return()=>{active=false;};},[favoriteKey]);
  const refreshBookings=()=>{try{setBookings(JSON.parse(localStorage.getItem('pglife-bookings')||'[]').filter((item)=>item.userId===user.id));}catch{setBookings([]);}};
  const cancelBooking=(bookingId)=>{const updated=JSON.parse(localStorage.getItem('pglife-bookings')||'[]').map((item)=>item.bookingId===bookingId&&item.userId===user.id?{...item,status:'Cancelled',cancelledAt:new Date().toISOString()}:item);localStorage.setItem('pglife-bookings',JSON.stringify(updated));refreshBookings();};
  const removeFavorite=(id)=>{const next=favoriteIds.filter((item)=>item!==id);localStorage.setItem(favoriteStorageKey(user.id),JSON.stringify(next));setFavoriteIds(next);};
  const saveProfile=(event)=>{event.preventDefault();setProfileError('');setProfileSuccess('');if(profile.fullName.trim().length<2){setProfileError('Enter your full name.');return;}if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())){setProfileError('Enter a valid email address.');return;}if(!/^[+]?[\d\s()-]{8,18}$/.test(profile.phone)||profile.phone.replace(/\D/g,'').length<8){setProfileError('Enter a valid phone number.');return;}try{updateProfile(profile);setProfileSuccess('Your profile details have been updated.');}catch(reason){setProfileError(reason.message||'Could not update profile.');}};
  const activeBookings=bookings.filter((item)=>item.status!=='Cancelled');
  const navSections=['Overview','My Profile','My Bookings','Favorites','Booking History'];
  const statusBadge=(status)=><span className={`dashboard-status ${status.toLowerCase()}`}>{status}</span>;
  const bookingCard=(item,allowCancel=false)=><article className="dashboard-booking-card" key={item.bookingId}><div className="dashboard-booking-top"><div><h3>{item.pgName}</h3><p>{item.city} | {item.roomType}</p></div>{statusBadge(item.status)}</div><div className="dashboard-booking-details"><span>Booking ID <strong>{item.bookingId}</strong></span><span>Check-in <strong>{item.checkInDate}</strong></span></div>{allowCancel&&item.status!=='Cancelled'&&<button className="cancel-booking-button" type="button" onClick={()=>cancelBooking(item.bookingId)}>Cancel booking</button>}</article>;
  return <div className="app-shell"><header className="site-header"><Link className="brand" to="/"><span className="brand-mark">P</span><span>PG <em>LIFE</em></span></Link><nav className="main-nav"><Link to="/explore">Explore PGs</Link><button className="login-button logout-button" type="button" onClick={()=>{logout();navigate('/');}}>Log out</button></nav></header><main className="dashboard-page"><div className="dashboard-welcome"><div><p className="eyebrow">Your PG LIFE space</p><h1>Welcome, {user.fullName.split(' ')[0]}</h1><p>Manage your profile, stays, and saved PGs.</p></div></div><div className="dashboard-layout"><nav className="dashboard-nav" aria-label="Dashboard sections">{navSections.map((item)=><button type="button" key={item} className={section===item?'active':''} aria-current={section===item?'page':undefined} onClick={()=>setSection(item)}>{item}</button>)}</nav><section className="dashboard-content" aria-live="polite"><h2>{section}</h2>
    {section==='Overview'&&<><div className="dashboard-stats"><article><strong>{activeBookings.length}</strong><span>Active bookings</span></article><article><strong>{favoriteIds.length}</strong><span>Saved PGs</span></article><article><strong>{bookings.length}</strong><span>Total booking records</span></article></div><div className="dashboard-overview-grid"><div><h3>Recent bookings</h3>{bookings.length?bookings.slice(-3).reverse().map((item)=>bookingCard(item)): <p className="dashboard-empty">You have no bookings yet. <Link to="/explore">Explore PGs</Link></p>}</div><div><h3>Quick links</h3><button className="dashboard-link-button" type="button" onClick={()=>setSection('My Profile')}>Update my profile</button><button className="dashboard-link-button" type="button" onClick={()=>setSection('Favorites')}>View saved PGs</button><Link className="dashboard-link-button" to="/explore">Find a PG</Link></div></div></>}
    {section==='My Profile'&&<form className="dashboard-profile-form" onSubmit={saveProfile}><label>Full name<input value={profile.fullName} onChange={(event)=>setProfile({...profile,fullName:event.target.value})} required/></label><label>Email<input type="email" value={profile.email} onChange={(event)=>setProfile({...profile,email:event.target.value})} required/></label><label>Phone<input type="tel" value={profile.phone} onChange={(event)=>setProfile({...profile,phone:event.target.value})} required/></label>{profileError&&<p className="auth-message error-message" role="alert">{profileError}</p>}{profileSuccess&&<p className="auth-message success-message" role="status">{profileSuccess}</p>}<button className="booking-button" type="submit">Save profile</button></form>}
    {section==='My Bookings'&&<div className="dashboard-booking-list">{activeBookings.length?activeBookings.map((item)=>bookingCard(item,true)):<div className="dashboard-empty"><p>No active bookings right now.</p><Link to="/explore">Find your next stay</Link></div>}</div>}
    {section==='Favorites'&&<div className="dashboard-favorites">{favoritePGs.length?favoritePGs.map((pg)=><article className="dashboard-favorite-card" key={pg.id}><Link to={`/pg/${pg.id}`}><img src={pg.images[0]} alt={`${pg.name} interior`}/></Link><div><h3><Link to={`/pg/${pg.id}`}>{pg.name}</Link></h3><p>{pg.city} | {pg.address}</p><span>INR {pg.monthlyRent.toLocaleString('en-IN')} / month ? Rating {pg.rating}</span><button className="cancel-booking-button" type="button" onClick={()=>removeFavorite(pg.id)}>Remove favorite</button></div></article>):<div className="dashboard-empty"><p>No saved PGs yet.</p><Link to="/explore">Explore PGs and save your favorites</Link></div>}</div>}
    {section==='Booking History'&&<div className="dashboard-booking-list">{bookings.length?[...bookings].reverse().map((item)=>bookingCard(item)):<div className="dashboard-empty"><p>Your booking history will appear here.</p><Link to="/explore">Browse PGs</Link></div>}</div>}
  </section></div></main></div>;
}

function AboutPage() {
  const services=[['01','Verified PG listings','Explore transparent listings with clear room, rent, and amenity details.'],['02','Flexible discovery','Compare cities, budgets, room types, and everyday facilities.'],['03','Booking support','Send a demo booking request and keep its status in your account.']];
  return <div className="app-shell"><header className="site-header"><Link className="brand" to="/"><span className="brand-mark">P</span><span>PG <em>LIFE</em></span></Link><nav className="main-nav"><Link to="/explore">Explore PGs</Link><Link to="/contact">Contact</Link><AuthActions/></nav></header><main className="about-page"><section className="about-hero"><p className="eyebrow">A place to begin again</p><h1>About PG Life</h1><p>We help people find comfortable, convenient PG living for every new chapter.</p><Link className="search-button" to="/explore">Find your stay <Icon name="arrow" size={17}/></Link></section><section className="about-story"><div><p className="eyebrow">Our mission</p><h2>Make finding a place feel simple.</h2><p>Moving to a new city is a big step. PG Life brings useful information and welcoming options together, so people can choose a stay with more confidence.</p></div><div><p className="eyebrow">Our vision</p><h2>More than a room. A place to belong.</h2><p>We imagine a world where everyone can find a safe, supportive home base close to the opportunities and people they care about.</p></div></section><section className="about-services"><div className="section-heading"><div><p className="eyebrow">What we do</p><h2>Services for your next move</h2></div></div><div className="about-service-grid">{services.map(([number,title,copy])=><article key={number}><span>{number}</span><h3>{title}</h3><p>{copy}</p></article>)}</div></section><section className="about-why"><div><p className="eyebrow">Why choose us</p><h2>Good details make better decisions.</h2><p>Compare verified sample listings, understand what is included, save favorites, and track booking requests in one place.</p><Link className="text-link" to="/explore">Explore PGs <Icon name="arrow" size={17}/></Link></div><ul><li>Clear monthly rent and deposit information</li><li>Room sharing and amenity details at a glance</li><li>Responsive discovery tools for phone and desktop</li><li>Demo booking and account tools that remember your choices</li></ul></section><section className="about-statistics"><div><strong>6</strong><span>sample cities</span></div><div><strong>18</strong><span>demo PG listings</span></div><div><strong>3</strong><span>room sharing options</span></div><div><strong>24/7</strong><span>browse anytime</span></div></section><section className="about-contact-cta"><div><p className="eyebrow">Questions or feedback?</p><h2>We would love to hear from you.</h2></div><Link className="search-button" to="/contact">Contact PG Life <Icon name="arrow" size={17}/></Link></section></main><Footer/></div>;
}

function ContactPage() {
  const [error,setError]=useState('');
  const [success,setSuccess]=useState('');
  const submit=(event)=>{
    event.preventDefault();setError('');setSuccess('');
    const values=new FormData(event.currentTarget);
    const submission={id:`MSG-${Date.now()}-${Math.random().toString(36).slice(2,7).toUpperCase()}`,name:String(values.get('name')||'').trim(),email:String(values.get('email')||'').trim(),phone:String(values.get('phone')||'').trim(),subject:String(values.get('subject')||'').trim(),message:String(values.get('message')||'').trim(),submittedAt:new Date().toISOString()};
    if(submission.name.length<2){setError('Enter your name.');return;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(submission.email)){setError('Enter a valid email address.');return;}
    if(!/^[+]?[\d\s()-]{8,18}$/.test(submission.phone)||submission.phone.replace(/\D/g,'').length<8){setError('Enter a valid phone number.');return;}
    if(submission.subject.length<3){setError('Add a subject so we can route your message.');return;}
    if(submission.message.length<10){setError('Please add a little more detail to your message.');return;}
    try{const stored=JSON.parse(localStorage.getItem('pglife-contact-submissions')||'[]');localStorage.setItem('pglife-contact-submissions',JSON.stringify([...stored,submission]));event.currentTarget.reset();setSuccess(`Thanks, ${submission.name}. Your message has been saved in this demo.`);}
    catch{setError('We could not save your message on this device. Please try again.');}
  };
  const faqs=[['How do I find a PG in my city?','Open Explore PGs and search by city or property name. You can narrow the results with budget, room, AC, and amenity filters.'],['Can I book a room through PG Life?','You can submit a demo booking request while signed in. The request is saved locally and does not process payment.'],['Is this a live property service?','This project uses sample listings and demo flows. Contact form messages are saved in this browser only.'],['How can I update my account details?','Sign in, open your dashboard, and choose My Profile to edit your name, email, or phone number.']];
  return <div className="app-shell"><header className="site-header"><Link className="brand" to="/"><span className="brand-mark">P</span><span>PG <em>LIFE</em></span></Link><nav className="main-nav"><Link to="/about">About</Link><Link to="/explore">Explore PGs</Link><AuthActions/></nav></header><main className="contact-page"><section className="contact-intro"><p className="eyebrow">We are here to help</p><h1>Contact PG Life</h1><p>Send a question, share feedback, or tell us what you are looking for.</p></section><div className="contact-layout"><section className="contact-form-panel"><h2>Send us a message</h2><p>Fill in the form and your demo submission will be saved on this device.</p>{success&&<div className="contact-success" role="status">{success}</div>}{error&&<div className="auth-message error-message" role="alert">{error}</div>}<form className="contact-form" onSubmit={submit} noValidate><label>Name<input name="name" autoComplete="name" placeholder="Your name" required/></label><label>Email<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required/></label><label>Phone<input name="phone" type="tel" autoComplete="tel" placeholder="Your phone number" required/></label><label>Subject<input name="subject" placeholder="How can we help?" required/></label><label className="message-field">Message<textarea name="message" rows="5" placeholder="Write your message..." minLength="10" required/></label><button className="booking-button" type="submit">Send message</button></form></section><aside className="contact-side"><article><span className="contact-mark">01</span><h3>Email us</h3><a href="mailto:hello@pglife.example">hello@pglife.example</a></article><article><span className="contact-mark">02</span><h3>Demo support</h3><p>Messages stay in your browser. This sample site does not send email.</p></article><article><span className="contact-mark">03</span><h3>Quick answers</h3><a href="#faq">Visit the FAQ section</a></article></aside></div><section className="faq-section" id="faq"><div className="section-heading"><div><p className="eyebrow">Frequently asked questions</p><h2>Helpful answers</h2></div></div><div className="faq-list">{faqs.map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section></main><Footer/></div>;
}

function Footer() {
  return <footer className="site-footer"><Link className="brand" to="/"><span className="brand-mark">P</span><span>PG <em>LIFE</em></span></Link><p>Made for living, made for you.</p><nav className="footer-links" aria-label="Footer"><Link to="/about">About</Link><Link to="/contact">Contact</Link><Link to="/explore">Explore PGs</Link></nav><a href="mailto:hello@pglife.example">hello@pglife.example</a><span>2026 PG LIFE</span></footer>;
}

function NotFoundPage() {
  return <div className="app-shell"><header className="site-header"><Link className="brand" to="/"><span className="brand-mark">P</span><span>PG <em>LIFE</em></span></Link></header><main className="empty-state detail-missing"><p className="eyebrow">404 ? Page not found</p><h1>This page isn?t here</h1><p>The link may be outdated, or the page may have moved.</p><Link className="search-button" to="/explore">Browse PGs</Link></main></div>;
}

function App() {
  return <BrowserRouter><AuthProvider><Routes><Route path="/" element={<HomePage />} /><Route path="/stays" element={<StaysPage />} /><Route path="/explore" element={<StaysPage />} /><Route path="/pg/:id" element={<PGDetailsPage />} /><Route path="/booking/:id" element={<ProtectedRoute><BookingPage /></ProtectedRoute>} /><Route path="/login" element={<LoginPage />} /><Route path="/signup" element={<SignupPage />} /><Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} /><Route path="/about" element={<AboutPage />} /><Route path="/contact" element={<ContactPage />} /><Route path="/account" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} /><Route path="*" element={<NotFoundPage />} /></Routes></AuthProvider></BrowserRouter>;
}

export default App;
