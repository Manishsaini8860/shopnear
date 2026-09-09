import { supabase } from './supabase.js'

async function testConnection() {
    const { data, error } = await supabase
        .from('products')
        .select('*')

    if (error) {
        console.log('Supabase connected!')
        console.log('Message:', error.message)
    } else {
        console.log('Supabase connected!')
        console.log(data)
    }
}

testConnection()