export interface Role {
  id: number;
  name: string;
  description?: string;
}

export interface SellerAccountInfo {
  id: number;
  user_id: number;
  status: 'pending' | 'active' | 'suspended';
  activated_at?: string | null;
}

export interface User {
  id: number;
  name: string;
  email: string;
  email_type: 'personal' | 'campus';
  status: 'active' | 'suspended' | 'deleted';
  email_verified_at?: string | null;
  roles?: Role[];
  seller_account?: SellerAccountInfo | null;
  sellerAccount?: SellerAccountInfo | null;
  profile?: {
    id: number;
    user_id: number;
    university_id?: number | null;
    student_number?: string | null;
    whatsapp_number?: string | null;
    bio?: string | null;
    city?: string | null;
    avatar?: string | null;
    university?: University | null;
  };
}

export interface University {
  id: number;
  name: string;
  slug: string;
  city?: string;
  province?: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  listing_type: 'product' | 'service';
  condition?: 'new' | 'used';
  stock?: number;
  pricing_type?: 'fixed' | 'starting_from' | 'negotiable';
  location?: string;
  status: 'active' | 'sold' | 'draft';
  image_url?: string;
  seller?: {
    id: number;
    name: string;
    university?: string;
    is_verified: boolean;
  };
}
