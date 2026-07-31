import { z } from 'zod';
import { ApiResponse } from '../utils/ApiResponse.js';
import { required } from '../database.js';
export async function getMspRate(req, res) {
    const crop = z
        .string()
        .trim()
        .min(1)
        .max(100)
        .parse(req.body?.crop)
        .toLowerCase();
    const rate = required(
        await req.db
            .collection('rates')
            .findOne({ crop_name: crop[0].toUpperCase() + crop.slice(1) }),
        'No MSP data found for this crop'
    );
    const price =
        '₹' + Math.round(rate.msp_per_kg * 100).toLocaleString('en-IN');
    res.json(
        new ApiResponse(
            200,
            {
                source: 'OFFICIAL_GOVT_DATA_' + rate.season.replace('-', '_'),
                crop: rate.crop_name,
                market: 'National MSP (Central Govt)',
                price_per_quintal: price,
                summary: `The ${rate.season} MSP for ${rate.crop_name} is ${price}/quintal.`,
            },
            'National MSP data retrieved successfully'
        )
    );
}
