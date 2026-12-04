const listings = $input.all();

return listings.map(item => {
  const L = item.json;

  return {
    json: {
      listing_id: L.listing_id,
      status: 'Available',
      listing_type: L.listing_type || 'sale',
      title: L.title,
      property_type: L.property_type,
      bhk: L.bhk,
      locality: L.locality,
      address: L.address,
      lat: '',
      lng: '',
      price_inr: L.price_inr,
      deposit: L.deposit || '',
      area_sqft: L.area_sqft,
      furnishing: L.furnishing,
      description: L.description,
      image_url: L.image_url,
      drive_file_ids: L.drive_file_ids,
      broker_name: L.broker_name,
      broker_phone: L.broker_phone,
      maps_link: '',
      created_at: $now
        .setZone('Asia/Kolkata')
        .toFormat('yyyy-MM-dd HH:mm:ss')
    }
  };
});
