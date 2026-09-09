import { supabase } from './supabase.js'

async function addProduct() {
    const { data, error } = await supabase
        .from('products')
        .insert([
            {
                name: 'Sample Product',
                description: 'First product',
                price: 100,
                category: 'General'
            }
        ])
        .select()

    if (error) {
        console.log('Error:', error.message)
    } else {
        console.log('Product added:')
        console.log(data)
    }
}

addProduct()