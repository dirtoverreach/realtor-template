import { serve } from 'https://deno.land/std@0.208.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Known provider defaults — override any field via env vars
const PROVIDER_DEFAULTS: Record<string, { tokenUrl: string; baseUrl: string }> = {
  trestle: {
    tokenUrl: 'https://api-trestle.corelogic.com/trestle/oidc/connect/token',
    baseUrl: 'https://api-trestle.corelogic.com/trestle/odata',
  },
  spark: {
    tokenUrl: 'https://sparkplatform.com/openid/connect/token',
    baseUrl: 'https://sparkapi.com/v1',
  },
  bridge: {
    tokenUrl: 'https://api.bridgedataoutput.com/api/v2/auth/token',
    baseUrl: 'https://api.bridgedataoutput.com/api/v2',
  },
}

function fmt(price: number | null | undefined): string | null {
  if (!price) return null
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(price)
}

// Maps a raw RESO/provider record to our DB schema shape
function mapListing(raw: Record<string, unknown>, provider: string) {
  if (provider === 'spark') {
    const media = raw.Media as Array<{ MediaURL?: string }> | undefined
    return {
      address: (raw.UnparsedAddress as string) ?? `${raw.StreetNumber} ${raw.StreetName}`,
      city: `${raw.City}, ${raw.StateOrProvince} ${raw.PostalCode}`,
      price: fmt(raw.ListPrice as number),
      beds: raw.BedroomsTotal ?? null,
      baths: raw.BathroomsTotalInteger ?? raw.BathroomsFull ?? null,
      sqft: raw.LivingArea ? (raw.LivingArea as number).toLocaleString() : null,
      image_url: media?.[0]?.MediaURL ?? null,
      mls_data: raw,
    }
  }

  // RESO Web API standard (Trestle, Bridge, custom)
  const suffix = raw.StreetSuffix ? ` ${raw.StreetSuffix}` : ''
  const media = raw.Media as Array<{ MediaURL?: string }> | undefined
  return {
    address: (raw.UnparsedAddress as string) ?? `${raw.StreetNumber} ${raw.StreetName}${suffix}`.trim(),
    city: `${raw.City}, ${raw.StateOrProvince} ${raw.PostalCode}`,
    price: fmt(raw.ListPrice as number),
    beds: raw.BedroomsTotal ?? null,
    baths: raw.BathroomsTotalInteger ?? raw.BathroomsFull ?? null,
    sqft: raw.LivingArea ? (raw.LivingArea as number).toLocaleString() : null,
    image_url: media?.[0]?.MediaURL ?? null,
    mls_data: raw,
  }
}

async function fetchToken(tokenUrl: string, clientId: string, clientSecret: string): Promise<string> {
  const res = await fetch(tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: clientId, client_secret: clientSecret }),
  })
  const json = await res.json()
  return json.access_token as string
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...CORS, 'Content-Type': 'application/json' } })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } },
    )
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...CORS, 'Content-Type': 'application/json' } })
    }

    const { mlsId } = await req.json() as { mlsId: string }
    if (!mlsId?.trim()) {
      return new Response(JSON.stringify({ error: 'mlsId is required' }), { status: 400, headers: { ...CORS, 'Content-Type': 'application/json' } })
    }

    const provider = Deno.env.get('MLS_PROVIDER') ?? 'trestle'
    const clientId = Deno.env.get('MLS_CLIENT_ID') ?? ''
    const clientSecret = Deno.env.get('MLS_CLIENT_SECRET') ?? ''
    const providerConfig = PROVIDER_DEFAULTS[provider] ?? {
      tokenUrl: Deno.env.get('MLS_TOKEN_URL') ?? '',
      baseUrl: Deno.env.get('MLS_BASE_URL') ?? '',
    }
    // Allow per-env URL overrides even for named providers
    const tokenUrl = Deno.env.get('MLS_TOKEN_URL') ?? providerConfig.tokenUrl
    const baseUrl = Deno.env.get('MLS_BASE_URL') ?? providerConfig.baseUrl

    const token = await fetchToken(tokenUrl, clientId, clientSecret)

    const url = `${baseUrl}/Property?$filter=ListingId eq '${encodeURIComponent(mlsId.trim())}'&$expand=Media&$top=1`
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } })
    if (!res.ok) throw new Error(`MLS API responded ${res.status}`)

    const json = await res.json()
    // OData wraps results in .value; some providers return the object directly
    const raw = (json.value?.[0] ?? json) as Record<string, unknown>
    if (!raw || !raw.ListingId) {
      return new Response(JSON.stringify({ error: 'Listing not found' }), { status: 404, headers: { ...CORS, 'Content-Type': 'application/json' } })
    }

    return new Response(JSON.stringify({ listing: mapListing(raw, provider) }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...CORS, 'Content-Type': 'application/json' },
    })
  }
})
