"use client";

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import PropertyCard from '@/components/PropertyCard';
import ContactModal from '@/components/ContactModal';
import ComparisonDrawer from '@/components/ComparisonDrawer';
import styles from './page.module.css';
import { API_URL as API } from '@/lib/api';

const POPULAR_TOWNS = ['Bolgatanga', 'Navrongo', 'Bawku', 'Walewale', 'Nalerigu', 'Gambaga', 'Zebilla', 'Sandema'];

export default function Home() {
  const [properties, setProperties] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useState({
    region: '',
    city_id: '',
    property_type: '',
    max_price: ''
  });
  const [currentUser, setCurrentUser] = useState(null);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [interestMessage, setInterestMessage] = useState('');
  const [selectedPropertyId, setSelectedPropertyId] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      try { setCurrentUser(JSON.parse(storedUser)); } catch (e) {}
    }
  }, []);

  useEffect(() => {
    fetchCities();
  }, []);

  useEffect(() => {
    searchProperties();
  }, [searchParams]);

  const upperEastCities = useMemo(() => cities.filter(c => c.region === 'Upper East'), [cities]);
  const northEastCities = useMemo(() => cities.filter(c => c.region === 'North East'), [cities]);

  const visibleTownChips = useMemo(() => {
    const pool = searchParams.region
      ? cities.filter(c => c.region === searchParams.region)
      : cities;
    const popular = POPULAR_TOWNS
      .map(name => pool.find(c => c.name.toLowerCase() === name.toLowerCase()))
      .filter(Boolean);
    return popular.length > 0 ? popular : pool.slice(0, 6);
  }, [cities, searchParams.region]);

  const hasActiveFilters = Boolean(
    searchParams.region || searchParams.city_id || searchParams.property_type || searchParams.max_price
  );

  const handleDelete = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/api/properties/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setProperties((prev) => prev.filter((p) => p.id !== id));
      }
    } catch (error) {
      console.error("Delete failed", error);
    }
  };

  const fetchCities = async () => {
    try {
      const response = await fetch(`${API}/api/cities`);
      if (!response.ok) throw new Error();
      const data = await response.json();
      // Enforce Upper East and North East only on the client as well
      setCities(data.filter(c => c.region === 'Upper East' || c.region === 'North East'));
    } catch (error) {
      console.error("Error fetching cities:", error);
    }
  };

  const searchProperties = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchParams.region) params.set('region', searchParams.region);
      if (searchParams.property_type) params.set('property_type', searchParams.property_type);
      if (searchParams.city_id) params.set('city_id', searchParams.city_id);
      if (searchParams.max_price) params.set('max_price', searchParams.max_price);

      const response = await fetch(`${API}/api/properties?${params.toString()}`);
      if (!response.ok) throw new Error();
      setProperties(await response.json());
    } catch (error) {
      console.error("Error fetching properties:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRegionSelect = (region) => {
    setSearchParams((prev) => ({
      ...prev,
      region,
      city_id: ''
    }));
  };

  const handleTownChipClick = (city) => {
    setSearchParams((prev) => {
      const isSame = String(prev.city_id) === String(city.id);
      return {
        ...prev,
        region: isSame ? prev.region : city.region,
        city_id: isSame ? '' : String(city.id),
      };
    });
  };

  const clearFilters = () => {
    setSearchParams({ region: '', city_id: '', property_type: '', max_price: '' });
  };

  return (
    <main className={styles.main}>
      <Navbar />

      {/* Hero */}
      <section className={styles.hero} aria-labelledby="hero-heading">
        <div className={styles.heroBackground} aria-hidden="true"></div>
        <div className="animate-fade-in">
          <div className={styles.brandPill}>
            <span className={styles.brandDot} aria-hidden="true"></span>
            RENTMAALAND BOLGA • UPPER EAST &amp; NORTH EAST REGIONS
          </div>

          <h1 id="hero-heading" className={styles.title}>
            Find Verified <span className="gradient-text">Homes &amp; Land</span> in Upper East &amp; North East
          </h1>
          <p className={styles.subtitle}>
            Welcome to <strong>Rentmaaland Bolga</strong> — your local property agency serving Bolgatanga, Navrongo, Bawku, Walewale, Nalerigu, and surrounding towns with verified listings and escrow protection.
          </p>

          {/* One-Tap Region Switcher */}
          <div className={styles.regionTabs} role="tablist" aria-label="Filter properties by region">
            <button
              type="button"
              role="tab"
              aria-selected={searchParams.region === ''}
              className={`${styles.regionTab} ${searchParams.region === '' ? styles.regionTabActive : ''}`}
              onClick={() => handleRegionSelect('')}
            >
              All Regions ({cities.length || 26} Towns)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={searchParams.region === 'Upper East'}
              className={`${styles.regionTab} ${searchParams.region === 'Upper East' ? styles.regionTabActive : ''}`}
              onClick={() => handleRegionSelect('Upper East')}
            >
              Upper East Region
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={searchParams.region === 'North East'}
              className={`${styles.regionTab} ${searchParams.region === 'North East' ? styles.regionTabActive : ''}`}
              onClick={() => handleRegionSelect('North East')}
            >
              North East Region
            </button>
          </div>

          {/* Search Bar */}
          <div className={`${styles.searchBar} glass`} role="search" aria-label="Property search">
            <div className={styles.selectGroup}>
              <label htmlFor="home-city-select">Town / Municipality</label>
              <select
                id="home-city-select"
                className={styles.select}
                value={searchParams.city_id}
                onChange={(e) => {
                  const chosenId = e.target.value;
                  const chosenCity = cities.find(c => String(c.id) === chosenId);
                  setSearchParams({
                    ...searchParams,
                    city_id: chosenId,
                    region: chosenCity ? chosenCity.region : searchParams.region
                  });
                }}
              >
                <option value="">
                  {searchParams.region ? `All Towns in ${searchParams.region}` : 'All Upper East & North East Towns'}
                </option>
                {(!searchParams.region || searchParams.region === 'Upper East') && upperEastCities.length > 0 && (
                  <optgroup label="Upper East Region">
                    {upperEastCities.map(city => (
                      <option key={city.id} value={city.id}>{city.name}</option>
                    ))}
                  </optgroup>
                )}
                {(!searchParams.region || searchParams.region === 'North East') && northEastCities.length > 0 && (
                  <optgroup label="North East Region">
                    {northEastCities.map(city => (
                      <option key={city.id} value={city.id}>{city.name}</option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>

            <div className={styles.selectGroup}>
              <label htmlFor="home-type-select">Listing Type</label>
              <select
                id="home-type-select"
                className={styles.select}
                value={searchParams.property_type}
                onChange={(e) => setSearchParams({ ...searchParams, property_type: e.target.value })}
              >
                <option value="">Rent &amp; Buy</option>
                <option value="Rent">For Rent</option>
                <option value="Buy">For Sale</option>
              </select>
            </div>

            <div className={styles.selectGroup}>
              <label htmlFor="home-price-select">Max Budget (GHS)</label>
              <select
                id="home-price-select"
                className={styles.select}
                value={searchParams.max_price}
                onChange={(e) => setSearchParams({ ...searchParams, max_price: e.target.value })}
              >
                <option value="">Any Budget</option>
                <option value="5000">Up to 5,000 GHS</option>
                <option value="50000">Up to 50,000 GHS</option>
                <option value="500000">Up to 500k GHS</option>
                <option value="1000000">Up to 1M GHS</option>
                <option value="5000000">Up to 5M GHS</option>
              </select>
            </div>

            <button type="button" className={styles.searchButton} onClick={searchProperties}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              Search
            </button>
          </div>

          {/* Popular Towns Quick-Chips */}
          {visibleTownChips.length > 0 && (
            <div className={styles.quickTowns} aria-label="Quick town filters">
              <span className={styles.quickLabel}>Popular towns:</span>
              {visibleTownChips.map(city => {
                const active = String(searchParams.city_id) === String(city.id);
                return (
                  <button
                    key={city.id}
                    type="button"
                    className={`${styles.townChip} ${active ? styles.townChipActive : ''}`}
                    onClick={() => handleTownChipClick(city)}
                    aria-pressed={active}
                  >
                    {city.name}
                  </button>
                );
              })}
              {hasActiveFilters && (
                <button type="button" className={styles.clearChip} onClick={clearFilters}>
                  Clear Filters ×
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Rentmaaland Bolga Local Highlights Strip */}
      <section className={styles.highlightsSection} aria-label="Why choose Rentmaaland Bolga">
        <div className={styles.highlightsGrid}>
          <div className={`${styles.highlightCard} glass`}>
            <div className={styles.highlightIcon} aria-hidden="true">📍</div>
            <div>
              <h3>Focused on Upper East &amp; North East</h3>
              <p>Local ground team in Bolgatanga covering Navrongo, Bawku, Zebilla, Walewale, Nalerigu, and Gambaga.</p>
            </div>
          </div>
          <div className={`${styles.highlightCard} glass`}>
            <div className={styles.highlightIcon} aria-hidden="true">🛡️</div>
            <div>
              <h3>Verified Listings &amp; Safe Escrow</h3>
              <p>Rentmaaland Bolga checks property ownership documents and coordinates every viewing safely.</p>
            </div>
          </div>
          <div className={`${styles.highlightCard} glass`}>
            <div className={styles.highlightIcon} aria-hidden="true">♿</div>
            <div>
              <h3>Built for Easy Access</h3>
              <p>Use the Accessibility button at the bottom-left for larger text or high contrast, or <Link href="/contact" className={styles.inlineLink}>contact our Bolga desk</Link>.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Properties Grid */}
      <section className={styles.propertiesSection} aria-labelledby="listings-heading">
        <div className={styles.sectionHeader}>
          <div>
            <h2 id="listings-heading" className={styles.sectionTitle}>
              {searchParams.region
                ? `${searchParams.region} Region Listings`
                : 'Available Properties in Upper East & North East'}
            </h2>
            <p className={styles.sectionSub}>Managed exclusively by Rentmaaland Bolga</p>
          </div>
          <span className={styles.listingCount} aria-live="polite">
            {loading ? 'Updating listings...' : `${properties.length} listing${properties.length === 1 ? '' : 's'} found`}
          </span>
        </div>

        {loading ? (
          <div className={styles.loading} role="status">Loading properties across Upper East &amp; North East...</div>
        ) : properties.length > 0 ? (
          <div className={styles.grid}>
            {properties.map(property => (
              <PropertyCard
                key={property.id}
                property={property}
                cities={cities}
                currentUser={currentUser}
                guestMode={!currentUser}
                onDelete={handleDelete}
                onInterest={(prop) => {
                  const cityObj = cities.find(c => c.id === prop.city_id);
                  const cityName = cityObj ? `${cityObj.name} (${cityObj.region})` : 'Upper East / North East';
                  setSelectedPropertyId(prop.id);
                  setInterestMessage(`I am interested in the property: "${prop.title}" (ID: ${prop.id}) listed at GHS ${prop.price.toLocaleString()} in ${cityName}. Please provide more details.`);
                  setContactModalOpen(true);
                }}
              />
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <h3>No properties match your current filter</h3>
            <p>Try selecting another town in Upper East or North East, or clear your filters to see all available listings.</p>
            {hasActiveFilters && (
              <button type="button" className="btn-primary" style={{ marginTop: '1.25rem' }} onClick={clearFilters}>
                Show All Upper East &amp; North East Properties
              </button>
            )}
          </div>
        )}
      </section>
      <ComparisonDrawer cities={cities} />
      <ContactModal 
        isOpen={contactModalOpen} 
        onClose={() => setContactModalOpen(false)} 
        defaultMessage={interestMessage}
        propertyId={selectedPropertyId}
      />
    </main>
  );
}
