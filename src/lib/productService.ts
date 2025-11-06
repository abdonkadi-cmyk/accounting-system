import { supabase } from '../lib/supabase'

export interface Product {
  id?: string
  company_id: string
  product_code: string
  product_name: string
  product_name_ar: string
  category?: string
  unit: string
  purchase_price: number
  selling_price: number
  current_stock: number
  min_stock: number
  description?: string
  image_url?: string
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export const productService = {
  async getAll(companyId: string): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('company_id', companyId)
      .order('product_code', { ascending: true })

    if (error) throw error
    return data || []
  },

  async getById(id: string): Promise<Product | null> {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  },

  async create(product: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<Product> {
    const { data, error } = await supabase
      .from('products')
      .insert([product])
      .select()
      .single()

    if (error) throw error
    return data
  },

  async update(id: string, updates: Partial<Product>): Promise<Product> {
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)

    if (error) throw error
  },

  async search(companyId: string, searchTerm: string): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('company_id', companyId)
      .or(`product_code.ilike.%${searchTerm}%,product_name.ilike.%${searchTerm}%,product_name_ar.ilike.%${searchTerm}%`)
      .order('product_code', { ascending: true })

    if (error) throw error
    return data || []
  },

  async getLowStockProducts(companyId: string): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('company_id', companyId)
      .lte('current_stock', 'min_stock')
      .eq('is_active', true)

    if (error) throw error
    return data || []
  },

  async updateStock(id: string, quantity: number): Promise<Product> {
    const { data: product } = await supabase
      .from('products')
      .select('current_stock')
      .eq('id', id)
      .single()

    if (!product) throw new Error('Product not found')

    const { data, error } = await supabase
      .from('products')
      .update({ current_stock: product.current_stock + quantity })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },
}
