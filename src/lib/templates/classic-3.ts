import type { PaintTemplate } from '../core/models';
import { palette } from '../core/palette';

// Keep the full viewBox except for the two eye openings.
const paintClip = `
	M 0 0 H 400 V 300 H 0 Z
	M 82 110 Q 111 100 135 110 L 168 129
	Q 139 141 114 132 L 93 123 Z
	M 318 110 Q 289 100 265 110 L 232 129
	Q 261 141 286 132 L 307 123 Z
`;

export const classic3: PaintTemplate = {
	id: 'classic-3',
	label: 'Classic 3',
	version: 1,
	viewBox: '0 0 400 300',
	paintClip,
	regions: [
		{ id: 'outer', label: 'Outer', defaultColor: palette.lime.color },
		{ id: 'middle', label: 'Middle', defaultColor: palette.pink.color },
		{ id: 'inner', label: 'Inner', defaultColor: palette.black.color }
	],
	paths: [
		{
			regionId: 'outer',
			d: `
				M 200 83 L 167 57 L 153 73 L 101 50 L 47 29
				L 56 70 L 22 88 L 42 119 L 15 137
				Q 47 160 91 164 L 112 187 L 143 274
				L 159 220 L 157 189 L 176 161 L 200 149
				L 224 161 L 243 189 L 241 220 L 257 274
				L 288 187 L 309 164 Q 353 160 385 137
				L 358 119 L 378 88 L 344 70 L 353 29 L 299 50
				L 247 73 L 233 57 Z`
		},
		{
			regionId: 'middle',
			d: `
				M 200 95 L 170 72 L 157 86 L 96 64 L 61 49
				L 69 77 L 39 92 L 58 121 L 35 137
				Q 65 152 100 154 L 122 179 L 143 245
				L 149 220 L 147 187 L 171 153 L 200 139
				L 229 153 L 253 187 L 251 220 L 257 245
				L 278 179 L 300 154 Q 335 152 365 137
				L 342 121 L 361 92 L 331 77 L 339 49 L 304 64
				L 243 86 L 230 72 Z`
		},
		{
			regionId: 'inner',
			d: `
				M 200 108 L 168 85 L 158 96 L 91 75 L 73 67
				L 78 83 L 55 97 L 71 123 L 53 135
				Q 78 145 107 145 L 130 172 L 142 214
				L 138 184 L 164 147 L 200 131
				L 236 147 L 262 184 L 258 214
				L 270 172 L 293 145 Q 322 145 347 135
				L 329 123 L 345 97 L 322 83 L 327 67 L 309 75
				L 242 96 L 232 85 Z`
		}
	]
};
