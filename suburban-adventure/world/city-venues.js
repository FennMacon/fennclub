// Shared by street portals, scene saves and the room tour. Keep the original
// scene keys for the three main blocks.
export const cityVenues = {
    bodega:'Little Orbit Market', pho:'Lucky Spoon Pho', tattoo:'Crooked Halo Tattoo',
    vinyl_coffee:'Vinyl & Coffee', dive_bar:'The Dive', record_store:'Needle Drop Records',
    laundromat:'Spin Cycle Laundry', corner_cafe:'Kettle Bell Cafe', bookshop:'Dog Ear Books',
    arcade_bar:'Pixel Arcade', sushi:'Paper Crane Sushi', vintage:'Vintage Threads',
    bubble_tea:'Moon Rabbit Tea', smoke_shop:'Velvet Ember Smoke',
    apartment:'Triple Decker 23', garden:'Garden Supply', hardware:'Harvard Hardware',
    pharmacy:'Comm Ave Pharmacy', rehearsal:'Practice Rooms', music_club:'The Feedback Room',
    bakery:'Station Bakery', parcel:'Parcel Depot', auto:'Back Street Works', bike:'Bike Repair',
    dumplings:'Midnight Dumplings', sandwich:'Banh Mi Corner', kitchen:'Steam Table'
};
export const citySceneKey=type=>type.toUpperCase()+'_INTERIOR';

// Route by the original business, before the name generator adds a brand.
const venuesByBusiness={
    'Corner Market':'bodega','Basement Laundry':'laundromat','Rat City Repairs':'hardware',
    'Comm Ave Pharmacy':'pharmacy','Allston Books':'bookshop','Daybreak Cafe':'corner_cafe',
    'Static Records':'record_store','Practice Rooms':'rehearsal','Secondhand Sound':'record_store',
    'Night Window Vintage':'vintage','Linden Laundry':'laundromat','Porchlight Market':'bodega',
    'Basement Tapes':'record_store','Harvard Hardware':'hardware','Village Pizza':'kitchen',
    'Allston Exchange':'vintage','Seoul Kitchen':'kitchen','Midnight Dumplings':'dumplings',
    'Banh Mi Corner':'sandwich','Steam Table':'kitchen','Late Night Noodles':'pho',
    'Garden Supply':'garden','Union Corner Store':'bodega','Community Workshop':'hardware',
    'The Loading Dock':'music_club','After Hours Diner':'corner_cafe','Allston Arcade':'arcade_bar',
    'Station Bakery':'bakery','Bike Repair':'bike','Parcel Depot':'parcel','Back Street Auto':'auto',
    'The Feedback Room':'music_club','Back Street Works':'auto'
};
export const cityVenueFor=business=>venuesByBusiness[business];
