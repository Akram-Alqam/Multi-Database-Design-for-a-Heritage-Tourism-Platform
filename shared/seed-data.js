const cities = [
    { city_id: 'C001', name: 'Hebron', governorate: 'Hebron' },
    { city_id: 'C002', name: 'Bethlehem', governorate: 'Bethlehem' },
    { city_id: 'C003', name: 'Jerusalem', governorate: 'Jerusalem' },
    { city_id: 'C004', name: 'Nablus', governorate: 'Nablus' }
];

const interests = ['history', 'heritage', 'culture', 'architecture', 'religion', 'archaeology'];

const visitors = [
    { visitor_id: 'V001', name: 'Ahmad Khalil', email: 'ahmad@example.com', age: 25, city_id: 'C001', preferred_languages: ['Arabic', 'English'], interests: ['history', 'heritage', 'culture'], created_at: new Date('2026-08-20') },
    { visitor_id: 'V002', name: 'Sara Ali', email: 'sara@example.com', age: 22, city_id: 'C002', preferred_languages: ['English'], interests: ['architecture', 'history'], created_at: new Date('2026-08-25') },
    { visitor_id: 'V003', name: 'Omar Samir', email: 'omar@example.com', age: 30, city_id: 'C003', preferred_languages: ['Arabic'], interests: ['culture', 'religion'], created_at: new Date('2026-09-01') },
    { visitor_id: 'V004', name: 'Layla Hassan', email: 'layla@example.com', age: 28, city_id: 'C004', preferred_languages: ['Arabic', 'English'], interests: ['archaeology', 'history'], created_at: new Date('2026-09-10') },
    { visitor_id: 'V005', name: 'Yousef Nasser', email: 'yousef@example.com', age: 35, city_id: 'C002', preferred_languages: ['Arabic'], interests: ['heritage', 'religion'], created_at: new Date('2026-09-15') },
    { visitor_id: 'V006', name: 'Rana Odeh', email: 'rana@example.com', age: 31, city_id: 'C004', preferred_languages: ['Arabic', 'English'], interests: ['architecture', 'culture'], created_at: new Date('2026-09-28') },
    { visitor_id: 'V007', name: 'Tariq Mansour', email: 'tariq@example.com', age: 27, city_id: 'C001', preferred_languages: ['English'], interests: ['history', 'religion'], created_at: new Date('2026-10-05') },
    { visitor_id: 'V008', name: 'Dina Khoury', email: 'dina@example.com', age: 24, city_id: 'C003', preferred_languages: ['Arabic', 'English'], interests: ['culture', 'architecture', 'history'], created_at: new Date('2026-10-12') }
];

const guides = [
    { guide_id: 'G001', name: 'Mohammad Saleh', city_id: 'C001', languages: ['Arabic', 'English'], specialties: ['history', 'heritage'], services: ['Walking tour', 'Half-day tour'], experience_years: 8, description: 'Experienced heritage tour guide.', photos: [{ filename: 'g001.jpg', caption: 'Mohammad Saleh' }] },
    { guide_id: 'G002', name: 'Lina Ahmad', city_id: 'C002', languages: ['Arabic', 'English'], specialties: ['architecture', 'culture'], services: ['Walking tour', 'Full-day tour'], experience_years: 5, description: 'Specialist in cultural tourism.', photos: [{ filename: 'g002.jpg', caption: 'Lina Ahmad' }] },
    { guide_id: 'G003', name: 'Khaled Nasser', city_id: 'C003', languages: ['Arabic'], specialties: ['religion', 'history'], services: ['Walking tour'], experience_years: 10, description: 'Historical and religious heritage guide.', photos: [{ filename: 'g003.jpg', caption: 'Khaled Nasser' }] },
    { guide_id: 'G004', name: 'Nadia Fares', city_id: 'C004', languages: ['Arabic', 'English'], specialties: ['archaeology', 'history'], services: ['Archaeological tour', 'Full-day tour'], experience_years: 6, description: 'Archaeology guide in the Nablus area.', photos: [{ filename: 'g004.jpg', caption: 'Nadia Fares' }] }
];

const sites = [
    { site_id: 'S001', name: 'Old City of Hebron', city_id: 'C001', category: 'Historical', description: 'A historic Palestinian heritage destination.', tags: ['history', 'architecture', 'heritage'], photos: [{ filename: 'hebron-old-city.jpg', caption: 'Old City of Hebron' }] },
    { site_id: 'S002', name: 'Church of the Nativity', city_id: 'C002', category: 'Religious', description: 'A historic religious heritage site in Bethlehem.', tags: ['religion', 'history', 'culture'], photos: [{ filename: 'church-nativity.jpg', caption: 'Church of the Nativity' }] },
    { site_id: 'S003', name: 'Old City of Jerusalem', city_id: 'C003', category: 'Historical', description: 'A historic city with rich cultural heritage.', tags: ['history', 'culture', 'architecture'], photos: [{ filename: 'jerusalem-old-city.jpg', caption: 'Old City of Jerusalem' }] },
    { site_id: 'S004', name: 'Sebastia Archaeological Site', city_id: 'C004', category: 'Archaeological', description: 'An archaeological heritage destination.', tags: ['archaeology', 'history'], photos: [{ filename: 'sebastia.jpg', caption: 'Sebastia' }] },
    { site_id: 'S005', name: 'Old City of Nablus', city_id: 'C004', category: 'Historical', description: 'An old city known for its markets and architecture.', tags: ['architecture', 'culture', 'heritage'], photos: [{ filename: 'nablus-old-city.jpg', caption: 'Old City of Nablus' }] },
    { site_id: 'S006', name: 'Herodium', city_id: 'C002', category: 'Archaeological', description: 'An ancient hilltop fortress near Bethlehem.', tags: ['archaeology', 'history'], photos: [{ filename: 'herodium.jpg', caption: 'Herodium' }] }
];

const guesthouses = [
    { guesthouse_id: 'GH001', name: 'Hebron Heritage Guesthouse', city_id: 'C001', description: 'A sample guesthouse in Hebron.', services: ['WiFi', 'Breakfast'], price_per_night: 40, currency: 'USD', photos: [{ filename: 'hebron-guesthouse.jpg', caption: 'Guesthouse room' }] },
    { guesthouse_id: 'GH002', name: 'Bethlehem Guesthouse', city_id: 'C002', description: 'A sample guesthouse in Bethlehem.', services: ['WiFi', 'Breakfast', 'Parking'], price_per_night: 55, currency: 'USD', photos: [{ filename: 'bethlehem-guesthouse.jpg', caption: 'Guesthouse' }] },
    { guesthouse_id: 'GH003', name: 'Nablus Old City Guesthouse', city_id: 'C004', description: 'A sample guesthouse in Nablus.', services: ['WiFi', 'Breakfast'], price_per_night: 45, currency: 'USD', photos: [{ filename: 'nablus-guesthouse.jpg', caption: 'Guesthouse' }] }
];

const guideCoverage = [
    { guide_id: 'G001', site_id: 'S001' },
    { guide_id: 'G001', site_id: 'S006' },
    { guide_id: 'G002', site_id: 'S002' },
    { guide_id: 'G002', site_id: 'S006' },
    { guide_id: 'G003', site_id: 'S003' },
    { guide_id: 'G003', site_id: 'S002' },
    { guide_id: 'G004', site_id: 'S004' },
    { guide_id: 'G004', site_id: 'S005' }
];

const nearbySites = [
    { site_id_1: 'S002', site_id_2: 'S006', distance_km: 6 },
    { site_id_1: 'S002', site_id_2: 'S003', distance_km: 10 },
    { site_id_1: 'S001', site_id_2: 'S002', distance_km: 30 },
    { site_id_1: 'S004', site_id_2: 'S005', distance_km: 12 }
];

function tour(booking_id, visitor_id, site_id, guide_id, booked, visit, status) {
    return { booking_id, visitor_id, booking_type: 'tour', site_id, guide_id, booking_date: new Date(booked), visit_date: new Date(visit), status };
}

function stay(booking_id, visitor_id, guesthouse_id, booked, visit, status) {
    return { booking_id, visitor_id, booking_type: 'accommodation', guesthouse_id, booking_date: new Date(booked), visit_date: new Date(visit), status };
}

const bookings = [
    tour('B001', 'V001', 'S001', 'G001', '2026-09-01', '2026-09-10', 'completed'),
    tour('B002', 'V002', 'S002', 'G002', '2026-09-05', '2026-09-15', 'completed'),
    tour('B003', 'V003', 'S003', 'G003', '2026-09-12', '2026-09-20', 'completed'),
    tour('B004', 'V004', 'S004', 'G004', '2026-09-20', '2026-10-02', 'completed'),
    tour('B005', 'V001', 'S002', 'G002', '2026-10-01', '2026-10-08', 'completed'),
    tour('B006', 'V005', 'S001', 'G001', '2026-10-03', '2026-10-12', 'completed'),
    tour('B007', 'V006', 'S005', 'G004', '2026-10-10', '2026-10-18', 'completed'),
    tour('B008', 'V002', 'S006', 'G002', '2026-10-15', '2026-10-25', 'completed'),
    tour('B009', 'V007', 'S002', 'G002', '2026-10-20', '2026-11-01', 'completed'),
    tour('B010', 'V004', 'S001', 'G001', '2026-11-01', '2026-11-10', 'completed'),
    tour('B011', 'V008', 'S003', 'G003', '2026-11-05', '2026-11-14', 'completed'),
    tour('B012', 'V001', 'S004', 'G004', '2026-11-15', '2026-11-22', 'completed'),
    tour('B013', 'V005', 'S002', 'G002', '2026-11-20', '2026-12-01', 'completed'),
    tour('B014', 'V007', 'S002', 'G002', '2026-11-28', '2026-12-10', 'completed'),
    tour('B015', 'V002', 'S001', 'G001', '2026-12-01', '2026-12-10', 'completed'),
    tour('B016', 'V008', 'S002', 'G002', '2026-12-02', '2026-12-10', 'completed'),
    tour('B017', 'V003', 'S003', 'G003', '2026-12-08', '2026-12-20', 'confirmed'),
    tour('B018', 'V004', 'S005', 'G004', '2026-12-10', '2026-12-22', 'requested'),
    tour('B019', 'V001', 'S001', 'G001', '2026-12-05', '2026-12-15', 'cancelled'),
    stay('B020', 'V005', 'GH001', '2026-11-01', '2026-11-10', 'completed'),
    stay('B021', 'V002', 'GH002', '2026-12-02', '2026-12-25', 'requested')
];

const reviews = [
    { review_id: 'R001', booking_id: 'B001', visitor_id: 'V001', site_id: 'S001', guide_id: 'G001', rating: 5, comment: 'Excellent historical tour.', created_at: new Date('2026-09-11') },
    { review_id: 'R002', booking_id: 'B002', visitor_id: 'V002', site_id: 'S002', guide_id: 'G002', rating: 4, comment: 'A very interesting experience.', created_at: new Date('2026-09-16') },
    { review_id: 'R003', booking_id: 'B003', visitor_id: 'V003', site_id: 'S003', guide_id: 'G003', rating: 5, comment: 'Wonderful cultural experience.', created_at: new Date('2026-09-21') },
    { review_id: 'R004', booking_id: 'B005', visitor_id: 'V001', site_id: 'S002', guide_id: 'G002', rating: 5, comment: 'Helpful and informative guide.', created_at: new Date('2026-10-09') },
    { review_id: 'R005', booking_id: 'B006', visitor_id: 'V005', site_id: 'S001', guide_id: 'G001', rating: 4, comment: 'Good tour, a bit crowded.', created_at: new Date('2026-10-13') },
    { review_id: 'R006', booking_id: 'B007', visitor_id: 'V006', site_id: 'S005', guide_id: 'G004', rating: 4, comment: 'Loved the old markets.', created_at: new Date('2026-10-19') },
    { review_id: 'R007', booking_id: 'B009', visitor_id: 'V007', site_id: 'S002', guide_id: 'G002', rating: 5, comment: 'I enjoyed the heritage tour.', created_at: new Date('2026-11-02') },
    { review_id: 'R008', booking_id: 'B010', visitor_id: 'V004', site_id: 'S001', guide_id: 'G001', rating: 4, comment: 'Very knowledgeable guide.', created_at: new Date('2026-11-11') },
    { review_id: 'R009', booking_id: 'B012', visitor_id: 'V001', site_id: 'S004', guide_id: 'G004', rating: 5, comment: 'Amazing archaeological site.', created_at: new Date('2026-11-23') },
    { review_id: 'R010', booking_id: 'B013', visitor_id: 'V005', site_id: 'S002', guide_id: 'G002', rating: 4, comment: 'Well organized visit.', created_at: new Date('2026-12-02') },
    { review_id: 'R011', booking_id: 'B020', visitor_id: 'V005', guesthouse_id: 'GH001', rating: 5, comment: 'Warm hospitality and great breakfast.', created_at: new Date('2026-11-11') }
];

function getCompletedTourVisits() {
    return bookings
        .filter(booking => booking.booking_type === 'tour' && booking.status === 'completed')
        .map(booking => ({
            booking_id: booking.booking_id,
            site_id: booking.site_id,
            visitor_id: booking.visitor_id,
            visit_time: new Date(booking.visit_date.toISOString().slice(0, 10) + 'T10:00:00Z')
        }));
}

module.exports = {cities, interests, visitors, guides, sites, guesthouses, guideCoverage, nearbySites, bookings, reviews, getCompletedTourVisits};