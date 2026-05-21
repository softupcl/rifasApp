const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
  // Get a rifa
  const { data: rifas } = await supabase.from('rifas').select('id').limit(1);
  const rifaId = rifas[0].id;

  // Insert fake OTP
  const { data: verif, error } = await supabase.from('compra_verificaciones').insert({
    email: 'test@test.com',
    codigo: '123456',
    rifa_id: rifaId,
    numeros: [9999],
    comprador_nombre: 'Test',
    metodo_pago: 'efectivo',
    expires_at: new Date(Date.now() + 1000000).toISOString()
  }).select().single();
  
  if (error) {
    console.error("Insert Error:", error);
    return;
  }

  console.log("Created verification:", verif.id);

  // Make POST request
  try {
    const res = await fetch('http://localhost:3000/api/numeros', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        verification_id: verif.id,
        verification_code: '123456'
      })
    });
    
    const text = await res.text();
    console.log("Status:", res.status);
    console.log("Response:", text);
  } catch (err) {
    console.error("Fetch error:", err);
  }
}

test();
