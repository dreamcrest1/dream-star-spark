import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { products as staticProducts, type Product } from '@/data/products';
import { parsePlan } from '@/lib/parseDuration';

type DbProduct = {
  id: number;
  name: string;
  description: string;
  sale_price: number | null;
  regular_price: number;
  category: string;
  image: string;
  button_text: string;
};

const mapDb = (p: DbProduct): Product => {
  const plan = parsePlan(p.name, p.category);
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    salePrice: p.sale_price,
    regularPrice: Number(p.regular_price),
    category: p.category,
    image: p.image,
    buttonText: p.button_text,
    durationValue: plan.durationValue,
    durationUnit: plan.durationUnit,
    planType: plan.planType,
    badge: null,
  };
};

// Module-level cache so navigating between pages doesn't refetch / flash old data
let cachedProducts: Product[] | null = null;
let inflight: Promise<Product[]> | null = null;

async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .or('active.is.null,active.eq.true')
    .order('id', { ascending: true });
  if (!error && data && data.length > 0) {
    return (data as unknown as DbProduct[]).map(mapDb);
  }
  return staticProducts;
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>(cachedProducts ?? []);
  const [loading, setLoading] = useState(!cachedProducts);

  useEffect(() => {
    if (cachedProducts) return;
    let mounted = true;
    inflight = inflight ?? fetchProducts();
    inflight.then((list) => {
      cachedProducts = list;
      inflight = null;
      if (mounted) {
        setProducts(list);
        setLoading(false);
      }
    });
    return () => { mounted = false; };
  }, []);

  return { products, loading };
}


export type { Product };
