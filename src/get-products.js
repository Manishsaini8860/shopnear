import { supabase } from './supabase.js'

async function getProducts() {
    const { data, error } = await supabase
        .from('products')
        .select('*')

    if (error) {
        console.log('Error:', error.message)
    } else {
        console.log('Products:')
        console.log(data)
    }
}

getProducts()