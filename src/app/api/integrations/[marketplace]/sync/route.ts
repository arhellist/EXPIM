import { NextResponse } from 'next/server';
import { isMarketplacePath, pathToMarketplace } from '@/infrastructure/marketplace/types';
import {
  MarketplaceSyncError,
  runMarketplaceSync,
} from '@/infrastructure/marketplace/syncMarketplace';
import { errorResponse } from '@/lib/api/errors';

type RouteContext = { params: { marketplace: string } };

export async function POST(_request: Request, context: RouteContext) {
  try {
    const segment = context.params.marketplace?.toLowerCase() ?? '';
    if (!isMarketplacePath(segment)) {
      return errorResponse('VALIDATION_ERROR', 'marketplace must be ozon or wb', 400);
    }
    const marketplace = pathToMarketplace(segment);
    const result = await runMarketplaceSync(marketplace);
    const status = result.status === 'COMPLETED' ? 200 : 502;
    return NextResponse.json(result, { status });
  } catch (err) {
    if (err instanceof MarketplaceSyncError) {
      return errorResponse(err.code, err.message, err.status, err.details);
    }
    return errorResponse('INTERNAL_ERROR', 'Internal server error', 500);
  }
}