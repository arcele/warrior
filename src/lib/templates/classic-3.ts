import type { PaintTemplate } from '../core/models';

// Keep the full square except for the two almond-shaped openings.
const paintClip = `
	M 0 0 H 400 V 400 H 0 Z
	M 101 174 C 109 157 148 165 161 179 C 139 188 116 189 101 174 Z
	M 299 174 C 291 157 252 165 239 179 C 261 188 284 189 299 174 Z
`;

export const classic3: PaintTemplate = {
	id: 'classic-3',
	label: 'Classic Warrior',
	version: 2,
	viewBox: '0 0 400 400',
	paintClip,
	outlineRegionId: 'outer-border',
	regions: [
		{ id: 'outer-border', label: 'Outer border', defaultColor: '#EAC0A8' },
		{ id: 'pink-main', label: 'Pink main', defaultColor: '#E25A9A' },
		{ id: 'yellow-inner', label: 'Yellow inner', defaultColor: '#F2E600' },
		{ id: 'black-core', label: 'Black core', defaultColor: '#000000' }
	],
	// The broad contours overlap so each band continues cleanly into the tusks and spear.
	paths: [
		{
			regionId: 'outer-border',
			d: `
				M 200 16
				L 160 94
				C 118 82 84 80 53 100
				Q 51 102 51 106
				C 40 186 53 317 110 376
				C 99 329 106 285 127 240
				C 135 221 145 209 160 200
				Q 163 198 168 195
				C 171 223 176 261 180 267
				Q 185 274 200 282
				Q 215 274 220 267
				C 224 261 229 223 232 195
				Q 237 198 240 200
				C 255 209 265 221 273 240
				C 294 285 301 329 290 376
				C 347 317 360 186 349 106
				Q 349 102 347 100
				C 316 80 282 82 240 94
				L 200 16 Z`
		},
		{
			regionId: 'pink-main',
			d: `
				M 200 80
				L 170 133
				C 166 132 133 98 103 102
				Q 81 101 58 111
				C 49 115 41 262 95 348
				C 86 327 92 288 106 245
				C 116 215 125 203 171 193
				C 176 215 186 269 200 269
				C 214 269 224 215 229 193
				C 275 203 284 215 294 245
				C 308 288 314 327 305 348
				C 359 262 351 115 342 111
				Q 319 101 297 102
				C 267 98 234 132 230 133
				L 200 80 Z`
		},
		{
			regionId: 'yellow-inner',
			d: `
				M 200 116
				C 185 142 168 152 152 154
				C 116 131 91 129 66 140
				C 67 171 63 190 63 213
				C 63 244 69 291 80 307
				C 78 291 81 270 86 251
				C 94 226 103 211 111 205
				Q 133 193 175 190
				L 200 245
				L 225 190
				Q 267 193 289 205
				C 297 211 306 226 314 251
				C 319 270 322 291 320 307
				C 331 291 337 244 337 213
				C 337 190 333 171 334 140
				C 309 129 284 131 248 154
				C 232 152 215 142 200 116 Z`
		},
		{
			regionId: 'black-core',
			d: `
				M 200 150
				L 181 164
				Q 174 168 166 171
				C 139 154 94 151 76 158
				C 63 202 67 262 88 327
				C 75 275 77 243 95 204
				C 115 210 147 196 177 192
				C 183 191 191 210 200 226
				C 209 210 217 191 223 192
				C 253 196 285 210 305 204
				C 323 243 325 275 312 327
				C 333 262 337 202 324 158
				C 306 151 261 154 234 171
				Q 226 168 219 164
				L 200 150 Z`
		}
	]
};
