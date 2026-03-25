const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

// Initialize Express
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet({
  contentSecurityPolicy: false // Allow inline styles for SEO
}));
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// In-memory data store (replace with database in production)
const db = {
  services: [
    { id: '1', name: "Men's Haircut", price: 40, duration: 35, description: 'Classic haircut with clippers and scissors' },
    { id: '2', name: "Men's Haircut (Long)", price: 45, duration: 45, description: 'For longer hair - includes styling' },
    { id: '3', name: "Skin Fade", price: 45, duration: 45, description: 'Precision skin fade with any length on top' },
    { id: '4', name: "Haircut + Beard", price: 64, duration: 60, description: 'Full haircut with beard shaping and lining' },
    { id: '5', name: "Beard Only", price: 30, duration: 30, description: 'Beard shaped, blended and lined up' },
    { id: '6', name: "Hot Towel Shave", price: 40, duration: 30, description: 'Traditional straight razor shave' },
    { id: '7', name: "Full Shave + Beard", price: 70, duration: 60, description: 'Hot towel shave with beard trim combo' },
    { id: '8', name: "Kids/Middle School", price: 35, duration: 40, description: 'For young gentlemen' },
    { id: '9', name: "High School Cut", price: 40, duration: 45, description: 'Teen haircuts' },
    { id: '10', name: "High School Fade", price: 30, duration: 30, description: 'Quick fade for students' }
  ],
  barbers: [
    { id: '1', name: 'Jordan', bio: 'Owner & Master Barber with 10+ years experience', image: '/images/jordan.jpg', specialties: ['fades', 'designs', 'beard work'] }
  ],
  timeSlots: generateTimeSlots(),
  bookings: []
};

// Generate available time slots (9 AM - 7 PM, 30 min intervals)
function generateTimeSlots() {
  const slots = [];
  const startHour = 9;
  const endHour = 19;
  
  for (let day = 0; day < 14; day++) {
    const date = new Date();
    date.setDate(date.getDate() + day);
    
    // Skip Sundays
    if (date.getDay() === 0) continue;
    
    for (let hour = startHour; hour < endHour; hour++) {
      for (let min = 0; min < 60; min += 30) {
        slots.push({
          date: date.toISOString().split('T')[0],
          time: `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`,
          available: true
        });
      }
    }
  }
  return slots;
}

// ============ API ROUTES ============

// Get all services
app.get('/api/services', (req, res) => {
  res.json({
    success: true,
    data: db.services
  });
});

// Get all barbers
app.get('/api/barbers', (req, res) => {
  res.json({
    success: true,
    data: db.barbers
  });
});

// Get available time slots for a specific date
app.get('/api/slots/:date', (req, res) => {
  const { date } = req.params;
  const bookedSlots = db.bookings
    .filter(b => b.date === date && b.status !== 'cancelled')
    .map(b => b.time);
  
  const availableSlots = db.timeSlots
    .filter(s => s.date === date && !bookedSlots.includes(s.time))
    .map(s => s.time);
  
  res.json({
    success: true,
    data: availableSlots
  });
});

// Create a booking
app.post('/api/bookings', (req, res) => {
  const { name, phone, email, serviceId, barberId, date, time } = req.body;
  
  if (!name || !phone || !serviceId || !date || !time) {
    return res.status(400).json({
      success: false,
      error: 'Missing required fields'
    });
  }
  
  // Check if slot is still available
  const existingBooking = db.bookings.find(
    b => b.date === date && b.time === time && b.status !== 'cancelled'
  );
  
  if (existingBooking) {
    return res.status(409).json({
      success: false,
      error: 'This time slot is no longer available'
    });
  }
  
  const service = db.services.find(s => s.id === serviceId);
  const booking = {
    id: uuidv4(),
    name,
    phone,
    email: email || '',
    serviceId,
    serviceName: service?.name || 'Unknown',
    servicePrice: service?.price || 0,
    barberId: barberId || '1',
    barberName: db.barbers.find(b => b.id === barberId)?.name || 'Jordan',
    date,
    time,
    status: 'confirmed',
    createdAt: new Date().toISOString()
  };
  
  db.bookings.push(booking);
  
  res.status(201).json({
    success: true,
    data: {
      id: booking.id,
      date: booking.date,
      time: booking.time,
      service: booking.serviceName,
      barber: booking.barberName
    }
  });
});

// Get booking by ID
app.get('/api/bookings/:id', (req, res) => {
  const booking = db.bookings.find(b => b.id === req.params.id);
  
  if (!booking) {
    return res.status(404).json({
      success: false,
      error: 'Booking not found'
    });
  }
  
  res.json({
    success: true,
    data: booking
  });
});

// Cancel booking
app.delete('/api/bookings/:id', (req, res) => {
  const index = db.bookings.findIndex(b => b.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({
      success: false,
      error: 'Booking not found'
    });
  }
  
  db.bookings[index].status = 'cancelled';
  
  res.json({
    success: true,
    message: 'Booking cancelled successfully'
  });
});

// ============ FRONTEND - SEO PAGES ============

// Home page with SEO
app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Status For Men Barbershop | Premium Barber Services in Sarasota, FL</title>
  <meta name="description" content="Book your appointment at Status For Men Barbershop in Sarasota. Premium haircuts, fades, beard trims, and hot towel shaves. 5-star rated barbers with 10+ years experience.">
  <meta name="keywords" content="barber, barbershop, haircut, fade, beard trim, Sarasota, Florida, men's grooming">
  <meta name="geo.region" content="US-FL">
  <meta name="geo.placename" content="Sarasota">
  <meta property="og:title" content="Status For Men Barbershop | Book Online">
  <meta property="og:description" content="Premium barber services in Sarasota. Book your haircut today!">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://statusformen.barber">
  <link rel="canonical" href="https://statusformen.barber">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BarOrBeautySalon",
    "name": "Status For Men Barbershop",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "5376 Fruitville Road, Suite 24",
      "addressLocality": "Sarasota",
      "addressRegion": "FL",
      "postalCode": "34232",
      "addressCountry": "US"
    },
    "telephone": "+1",
    "openingHours": "Mo-Sa 09:00-19:00",
    "priceRange": "$$",
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "5.0",
      "reviewCount": "458"
    }
  }
  </script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0a0a0a; color: #fff; line-height: 1.6; }
    .container { max-width: 1200px; margin: 0 auto; padding: 0 20px; }
    header { background: linear-gradient(135deg, #1a1a1a 0%, #0d0d0d 100%); padding: 60px 0 40px; text-align: center; border-bottom: 2px solid #c9a227; }
    .logo { font-size: 3rem; font-weight: 700; color: #c9a227; letter-spacing: 2px; text-transform: uppercase; }
    .tagline { color: #888; margin-top: 10px; font-size: 1.1rem; }
    .cta-button { display: inline-block; background: #c9a227; color: #000; padding: 18px 40px; font-size: 1.2rem; font-weight: 600; text-decoration: none; border-radius: 4px; margin-top: 30px; transition: all 0.3s; }
    .cta-button:hover { background: #ddb632; transform: translateY(-2px); }
    .features { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 30px; padding: 60px 0; }
    .feature { background: #1a1a1a; padding: 30px; border-radius: 8px; text-align: center; border: 1px solid #333; }
    .feature-icon { font-size: 2.5rem; margin-bottom: 15px; }
    .feature h3 { color: #c9a227; margin-bottom: 10px; }
    .services-preview { background: #111; padding: 60px 0; }
    .services-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; margin-top: 40px; }
    .service-card { background: #1a1a1a; padding: 25px; border-radius: 8px; border-left: 4px solid #c9a227; }
    .service-card h3 { color: #fff; margin-bottom: 8px; }
    .service-card .price { color: #c9a227; font-size: 1.3rem; font-weight: 600; }
    .service-card .duration { color: #666; font-size: 0.9rem; }
    .reviews { padding: 60px 0; text-align: center; }
    .rating { font-size: 3rem; color: #c9a227; }
    .review-count { color: #666; margin-top: 10px; }
    .review-examples { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; margin-top: 40px; }
    .review { background: #1a1a1a; padding: 20px; border-radius: 8px; text-align: left; }
    .review-author { color: #c9a227; font-weight: 600; }
    .review-text { color: #aaa; margin-top: 10px; font-style: italic; }
    footer { background: #0d0d0d; padding: 40px 0; text-align: center; border-top: 1px solid #333; }
    .contact-info { color: #666; }
    .contact-info a { color: #c9a227; text-decoration: none; }
  </style>
</head>
<body>
  <header>
    <div class="container">
      <div class="logo">STATUS FOR MEN</div>
      <p class="tagline">Premium Barbershop Experience in Sarasota, Florida</p>
      <a href="#book" class="cta-button">Book Now</a>
    </div>
  </header>
  
  <section class="features">
    <div class="container">
      <div class="feature">
        <div class="feature-icon">✂️</div>
        <h3>Premium Cuts</h3>
        <p>Master barbers with 10+ years of experience delivering precision cuts, fades, and styles.</p>
      </div>
      <div class="feature">
        <div class="feature-icon">🪒</div>
        <h3>Hot Towel Shaves</h3>
        <p>Traditional straight razor shaves and expert beard grooming. Classic barbershop experience.</p>
      </div>
      <div class="feature">
        <div class="feature-icon">📱</div>
        <h3>Easy Booking</h3>
        <p>Book online 24/7. No app download required. Instant confirmation and reminders.</p>
      </div>
    </div>
  </section>
  
  <section class="services-preview">
    <div class="container">
      <h2 style="text-align:center;color:#c9a227;font-size:2rem;">Our Services</h2>
      <div class="services-grid">
        <div class="service-card">
          <h3>Men's Haircut</h3>
          <div class="price">$40</div>
          <div class="duration">35 min</div>
        </div>
        <div class="service-card">
          <h3>Skin Fade</h3>
          <div class="price">$45</div>
          <div class="duration">45 min</div>
        </div>
        <div class="service-card">
          <h3>Haircut + Beard</h3>
          <div class="price">$64</div>
          <div class="duration">60 min</div>
        </div>
        <div class="service-card">
          <h3>Beard Only</h3>
          <div class="price">$30</div>
          <div class="duration">30 min</div>
        </div>
        <div class="service-card">
          <h3>Hot Towel Shave</h3>
          <div class="price">$40</div>
          <div class="duration">30 min</div>
        </div>
        <div class="service-card">
          <h3>Kids/Middle School</h3>
          <div class="price">$35</div>
          <div class="duration">40 min</div>
        </div>
      </div>
    </div>
  </section>
  
  <section class="reviews">
    <div class="container">
      <h2 style="color:#c9a227;font-size:2rem;">What Clients Say</h2>
      <div class="rating">★ 5.0</div>
      <div class="review-count">458 reviews</div>
      <div class="review-examples">
        <div class="review">
          <div class="review-author">Emmett</div>
          <div class="review-text">"Fantastic service, skilled, will book again"</div>
        </div>
        <div class="review">
          <div class="review-author">HARRY</div>
          <div class="review-text">"A Great Hair Cut by JORDAN"</div>
        </div>
        <div class="review">
          <div class="review-author">Timothy</div>
          <div class="review-text">"Jordan is the man, best barber in the SRQ area."</div>
        </div>
        <div class="review">
          <div class="review-author">Szilágyi Sipeki</div>
          <div class="review-text">"He is the best in our area! My son loves his cool hairstyle!"</div>
        </div>
      </div>
    </div>
  </section>
  
  <footer>
    <div class="container">
      <div class="logo" style="font-size:1.5rem;">STATUS FOR MEN</div>
      <div class="contact-info" style="margin-top:20px;">
        <p>5376 Fruitville Road, Suite 24, Sarasota, FL 34232</p>
        <p style="margin-top:10px;">Mon-Sat: 9AM - 7PM</p>
      </div>
    </div>
  </footer>
  
  <div id="book"></div>
  <script src="/app.js"></script>
</body>
</html>`);
});

// Landing page with SEO
app.get('/landing', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'landing.html'));
});

// Landing page is the home
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'landing.html'));
});

// Booking app
app.get('/book', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Status For Men Booking running on http://localhost:${PORT}`);
});