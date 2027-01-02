// A imagem fixa de cada modelo no álbum: uma por modelo, sempre a mesma. Vêm da Wikimedia Commons, com licença livre.
// Formato: chave do catálogo, ficheiro na Commons, licença, autor (separados por tabulações).
const RAW = `
abarth|500	e/e4/Fiat_500_Abarth_front.JPG	CC BY-SA 3.0	M 93
abarth|124 spider	f/f8/Fiat_124_Spider_1368cc_registered_September_2016.jpg	CC BY-SA 4.0	Charles01
abarth|punto	2/29/2008_Fiat_Abarth_Grande_Punto.jpg	CC0	Calreyn88
alfa romeo|mito	e/e5/Alfa-Romeo_MiTO_(Schaffhausen,_2021)_(cropped).jpg	CC BY-SA 4.0	JoachimKohler-HB
alfa romeo|giulietta	0/00/2017_Alfa_Romeo_Giulietta_(940_Series_3)_Super_hatchback_(2018-10-19)_01.jpg	CC BY-SA 4.0	EurovisionNim
alfa romeo|147	c/c0/2002_Alfa_Romeo_147_(MY02)_Selespeed_Twin_Spark_5-door_hatchback_(2010-11-28).jpg	Public domain	OSX
alfa romeo|156	a/a7/Alfa_156_berlina_932.jpg	CC BY-SA 4.0	Salexx156
alfa romeo|159	2/2c/Alfa_159_grey.jpg	CC BY-SA 2.0	David Villarreal Fernández
alfa romeo|166	2/28/2005_Alfa_Romeo_166_T_Spark_Lusso.jpg	CC BY-SA 4.0	Calreyn88
alfa romeo|145	0/02/1998_Alfa_Romeo_145_BS_O24.jpg	CC BY-SA 4.0	MrWalkr
alfa romeo|gt	4/47/Alfa_GT_20090801_front.JPG	Attribution	M 93
alfa romeo|brera	7/7a/2007_Alfa_Romeo_Brera_V6_coupe_(23416268426).jpg	CC BY 2.0	Jeremy from Sydney, Australia
alfa romeo|spider	7/75/Alfa_Romeo_Spider_(24928094612)_(cropped).jpg	CC BY 2.0	Marco 56
alfa romeo|gtv	1/17/Alfa_Romeo_GTV_916.jpg	CC BY-SA 2.0	https://www.flickr.com/photos/tonysphotos/
alfa romeo|4c	3/34/Festival_automobile_international_2014_-_Alfa_Romeo_4C_-_009.jpg	CC BY-SA 3.0	Thesupermat
alfa romeo|giulia	7/72/Alfa_Romeo_Giulia_(952)_Washington_DC_Metro_Area,_USA_(1).jpg	CC BY 4.0	OWS Photography
alfa romeo|stelvio	a/ad/Alfa_Romeo_Stelvio_Suv_Free_Car_Picture_-_Give_Credit_Via_Link.(cropped).jpg	CC BY 2.0	Motor Verso
alfa romeo|tonale	d/d8/2023-AR-Tonale-01_(bearb_Sp_2).jpg	CC BY 4.0	Matthias v.d. Elbe
alfa romeo|junior	e/e0/Alfa_Romeo_Junior_Auto_Zuerich_2024_DSC_6376.jpg	CC BY-SA 4.0	Alexander-93
alfa romeo|75	e/e4/Alfa_Romeo_Milano_in_red,_front_left.jpg	CC BY-SA 3.0	Mr.choppers
alfa romeo|33	4/4a/Alfaromeo_33_1.3cc_anno_1990.JPG	CC BY-SA 3.0	Lelenightwave
alfa romeo|alfasud	c/c3/1977_Alfa_Romeo_Alfasud_5M.jpg	CC BY-SA 4.0	Calreyn88
alpine|a110	3/31/2018_Alpine_A110_Premiere_Edition_Auto_(69388).jpg	CC BY-SA 4.0	Calreyn88
alpine|a290	a/a5/2025_Renault_5_E-Tech_in_Jaune_Pop_nacré,_front_left.jpg	CC BY-SA 4.0	Mr.choppers
alpine|a390	9/95/Alpine_A390_GT_–_f_11042026.jpg	CC BY-SA 3.0 de	© M 93
alpine|a310	a/a5/Renault_Alpine_A310.jpg	CC BY-SA 3.0	Alex Collard, my brother. Uploaded with his permission under
aston martin|vantage	b/b7/2019_Aston_Martin_Vantage_V8_Automatic_4.0_(1).jpg	CC BY-SA 4.0	Vauxford
aston martin|db9	4/43/Aston_Martin_DB9_coupe_03_(cropped).jpg	CC BY 3.0	Maksim Sidorov
aston martin|db11	9/92/2018_Aston_Martin_DB11_V8_Automatic_4.0_Front.jpg	CC BY-SA 4.0	Vauxford
aston martin|db12	c/ca/Aston_Martin_DB12_1X7A1921.jpg	CC BY-SA 4.0	Alexander-93
aston martin|dbs	9/9a/2019_Aston_Martin_DBS_Superleggera_Volante_5.2.jpg	CC BY-SA 4.0	Vauxford
aston martin|dbx	e/e0/2021_Aston_Martin_DBX_in_Midnight_Blue,_front_left.jpg	CC BY-SA 3.0	Mr.choppers
aston martin|rapide	8/8c/2014_AM_Rapide_S_front.jpg	CC BY-SA 3.0	Mr.choppers
aston martin|vanquish	c/cf/Aston_Martin_Vanquish_S_-_prawy_przód_(MSP17).jpg	CC BY-SA 3.0	Jakub "flyz1" Maciejewski
aston martin|valkyrie	e/ec/Aston_Martin_Valkyrie_Verification_Prototype_001_Genf_2019_1Y7A5569.jpg	CC BY-SA 4.0	Alexander Migl
aston martin|valhalla	3/34/2026_Aston_Martin_Valhalla_SCD_26_(cropped).jpg	CC BY-SA 4.0	MrWalkr
audi|a1	a/ad/2018_Audi_A1_S_Line_30_TFSi_S-A_1.0.jpg	CC BY-SA 4.0	Vauxford
audi|a2	0/0a/Audi_A2_Diesel_1390cc_registered_April_2003_02.jpg	CC BY-SA 4.0	Charles01
audi|a3	1/1d/Audi_A3_8Y_Sedan_IMG_5936.jpg	CC BY-SA 4.0	Alexander Migl
audi|a4	3/35/Audi_A4_B9_sedans_(FL)_1X7A2441.jpg	CC BY-SA 4.0	Alexander-93
audi|a5	1/1d/Audi_A5_B10_DSC_7314.jpg	CC BY-SA 4.0	Alexander Migl
audi|a6	e/eb/Audi_A6_C9_IAA_2025_DSC_1920.jpg	CC BY-SA 4.0	Alexander-93
audi|a7	d/d2/2018_Audi_A7_S_Line_40_TDi_S-A_2.0.jpg	CC BY-SA 4.0	Vauxford
audi|a8	3/31/2018_Audi_A8_50_TDi_Quattro_Automatic_3.0.jpg	CC BY-SA 4.0	Vauxford
audi|q2	e/e3/2017_Audi_Q2_Sport_TDi_1.6_Front.jpg	CC BY-SA 4.0	Vauxford
audi|q3	3/3a/Audi_Q3_F3_DSC_7494.jpg	CC BY-SA 4.0	Alexander Migl
audi|q4 e tron	0/05/2021_Audi_Q4_e-tron_Sport_35.jpg	CC BY-SA 4.0	Vauxford
audi|q5	6/6d/Audi_Q5_2.0_TDI_quattro_S_line_(GU)_–_f_13102025.jpg	CC BY-SA 3.0 de	© M 93
audi|q6 e tron	a/a7/Audi_Q6_e-tron_DSC_7829.jpg	CC BY-SA 4.0	Alexander Migl
audi|q7	5/5f/Audi_Q7_4M_FL2_3.0_V6_MHEV_quattro_Satellite_Silver_Metallic_01_(cropped).jpg	CC BY-SA 4.0	Ethan Llamas
audi|q8	3/3f/2018_Audi_Q8_S_Line_50_TDi_Quattro_3.0_Front.jpg	CC BY-SA 4.0	Vauxford
audi|q8 e tron	d/d5/2020_Audi_e-Tron_Sport_50_Quattro.jpg	CC BY-SA 4.0	Vauxford
audi|e tron gt	d/d5/Audi_e-tron_GT_IMG_5689.jpg	CC BY-SA 4.0	Alexander Migl
audi|tt	0/0a/2019_Audi_TT_Sport_40_TFSi_S-A_2.0_Front.jpg	CC BY-SA 4.0	Vauxford
audi|r8	d/d2/2018_Audi_R8_Coupe_V10_plus_Front.jpg	CC BY-SA 4.0	Vauxford
audi|80	b/b4/Audi80-1992.JPG	Public domain	Mikael Wall
audi|100	d/d5/1992_Audi_100_(4A)_2.8_quattro_sedan_(2015-08-07)_01.jpg	Public domain	OSX
audi|quattro	5/5e/1985_Audi_Quattro.jpg	CC0	Calreyn88
bentley|continental gt	e/e1/Bentley_Continental_GT_First_Edition_(49919050697)_(cropped)_(cropped).jpg	CC BY-SA 2.0	Alexandre Prevot from Nancy, France
bentley|flying spur	c/c2/Bentley_Flying_Spur_(2019)_IMG_2635.jpg	CC BY-SA 4.0	Alexander Migl
bentley|bentayga	d/d0/Bentley_Bentayga_V8_(FL)_IMG_0005.jpg	CC BY-SA 4.0	Alexander Migl
bentley|mulsanne	0/04/BENTLEY_MULSANNE_(2010)_China_(3).jpg	CC BY-SA 4.0	Dinkun Chen
bentley|arnage	7/7a/Bentley_Arnage_R_(Facelift)_–_Frontansicht_(1),_3._September_2012,_Düsseldorf.jpg	CC BY-SA 3.0 de	M 93
bmw|serie 1	5/56/BMW_120_(F70)_Leonberg_2024_IMG_1068.jpg	CC BY-SA 4.0	Alexander-93
bmw|serie 2	b/b2/BMW_G42_1X7A5766.jpg	CC BY-SA 4.0	Alexander Migl
bmw|serie 2 active tourer	f/f4/2022_BMW_220i_Active_Tourer_Luxury_MHEV_Automatic_1.5_Front.jpg	CC BY-SA 4.0	Vauxford
bmw|serie 3	9/91/BMW_G20_(2022)_IMG_7316_(2).jpg	CC BY-SA 4.0	Alexander-93
bmw|serie 4	9/90/2021_BMW_420i_M_Sport_Automatic_2.0.jpg	CC BY-SA 4.0	Vauxford
bmw|serie 5	8/86/BMW_G60_520i_1X7A2443.jpg	CC BY-SA 4.0	Alexander-93
bmw|serie 6	3/34/BMW_640i_(8057984410).jpg	CC BY 2.0	nakhon100
bmw|serie 7	9/97/BMW_730d_(G11,_Facelift)_–_f_16012021.jpg	CC BY-SA 3.0 de	© M 93
bmw|serie 8	c/c7/2022_BMW_M850i_xDrive_Coupe,_front_right,_10-17-2022.jpg	CC BY-SA 4.0	MercurySable99
bmw|x1	b/bc/BMW_U11_1X7A6826.jpg	CC BY-SA 4.0	Alexander-93
bmw|x2	e/e9/BMW_U10_1X7A2456.jpg	CC BY-SA 4.0	Alexander-93
bmw|x3	7/72/BMW_G45_20_IMG_3794.jpg	CC BY-SA 4.0	Alexander-93
bmw|x4	3/35/2018_BMW_X4_xDrive20d_M_Sport_Automatic_2.0.jpg	CC BY-SA 4.0	Vauxford
bmw|x5	f/f1/2019_BMW_X5_M50d_Automatic_3.0.jpg	CC BY-SA 4.0	Vauxford
bmw|x6	b/b9/BMW_G06_IMG_3142.jpg	CC BY-SA 4.0	Alexander Migl
bmw|x7	0/00/BMW_G07_1X7A1696.jpg	CC BY-SA 4.0	Alexander-93
bmw|xm	a/a3/BMW_XM_(G09)_IMG_7778.jpg	CC BY-SA 4.0	Alexander-93
bmw|z3	3/38/1999_BMW_Z3_2.3_roadster,_front_right,_08-24-2024.jpg	CC BY-SA 4.0	MercurySable99
bmw|z4	0/0a/BMW_G29_Z4_M40i_(Facelift)_1X7A6946-with-less-seller-info.jpg	CC BY 4.0	Alexander-93
bmw|z1	3/3e/Red_BMW_Z1_HCC21.jpg	CC BY-SA 4.0	MrWalkr
bmw|z8	5/5d/2002_BMW_Z8_4.jpg	CC BY-SA 4.0	Calreyn88
bmw|i3	2/25/BMW_i3_(I01)_China_(2).jpg	CC BY-SA 4.0	Dinkun Chen
bmw|i4	a/ad/BMW_i4_IMG_6695.jpg	CC BY-SA 4.0	Alexander Migl
bmw|i5	f/fd/BMW_i5_(G60)_China_(2).jpg	CC BY-SA 4.0	Dinkun Chen
bmw|i7	5/55/BMW_G70_M760e_xDrive_DSC_7348.jpg	CC BY-SA 4.0	Alexander Migl
bmw|i8	e/e9/2016_BMW_i8.jpg	CC BY-SA 4.0	Vauxford
bmw|ix	b/b2/BMW_iX_IAA_2021_1X7A0204.jpg	CC BY-SA 4.0	Alexander Migl
bmw|ix1	6/65/2022_BMW_X1_sDrive18d_M_Sport_MHEV_Automatic_2.0.jpg	CC BY-SA 4.0	Vauxford
bmw|ix2	2/2a/BMW_iX2_xDrive30_IMG_1811.jpg	CC BY-SA 4.0	Alexander-93
bmw|ix3	a/a6/BMW_iX3_50_xDrive_M_Sportpaket_Pro_(NA5)_–_f_17052026.jpg	CC BY-SA 3.0 de	© M 93
bmw|2002	2/2d/Blackrock,_Co_Dublin_-_Ireland_(4799982672).jpg	CC BY 2.0	Mic from Reading - Berkshire, United Kingdom
bmw|e9	b/bd/BMWE9CSc.jpg	CC BY-SA 3.0	Olli1800
bmw|isetta	9/93/BMW_Isetta_-_Flickr_-_mick_-_Lumix.jpg	CC BY 2.0	Mick from Northamptonshire, England
bugatti|veyron	c/c9/Bugatti_Veyron_16.4_–_Frontansicht_(1),_5._April_2012,_Düsseldorf.jpg	CC BY-SA 3.0 de	M 93
bugatti|chiron	1/18/Bugatti_Chiron_1.jpg	CC BY-SA 4.0	Calreyn88
bugatti|divo	1/16/Bugatti_Divo,_GIMS_2019,_Le_Grand-Saconnex_(GIMS0029).jpg	CC BY-SA 4.0	Matti Blume
bugatti|tourbillon	5/51/Bugatti_Tourbillon.jpg	CC BY-SA 4.0	MrWalkr
bugatti|eb110	6/6a/1995_Bugatti_EB110SS_in_Blu_Bugatti,_front_left_(Greenwich).jpg	CC BY-SA 3.0	Mr.choppers
byd|dolphin	6/60/2021_BYD_Dolphin_EV_(front).jpg	CC BY-SA 4.0	User3204
byd|dolphin surf	0/09/2023_ВYD_Seagull_(front).jpg	CC BY-SA 4.0	User3204
byd|atto 2	2/21/BYD_Atto_2_IAA_2025_DSC_2131.jpg	CC BY-SA 4.0	Alexander-93
byd|atto 3	3/3e/BYD_Atto_3_1X7A6491.jpg	CC BY-SA 4.0	Alexander Migl
byd|seal	6/60/2022_BYD_Seal.jpg	CC BY-SA 4.0	User3204
byd|seal u	0/02/2023_BYD_Song_Plus_DM-i_(front).jpg	CC BY-SA 4.0	User3204
byd|sealion 7	6/65/2025_BYD_Sealion_7_Performance_front.jpg	CC BY-SA 4.0	LuvsMG481
byd|han	a/ab/2023_BYD_Han_DM-i_(facelift),_front_8.17.23.jpg	CC BY-SA 4.0	Kevauto
byd|tang	b/bb/BYD_Tang_DM-p_front_quarter_trimmed_2.jpg	CC BY-SA 4.0	BYD Tang DM-p front quarter.jpg: Taylormilan3216 derivative 
chevrolet|matiz	5/50/2005_Chevrolet_Matiz_(1).jpg	CC BY-SA 4.0	Dogs.barking.duster.rolling
chevrolet|spark	f/f1/2020_Chevrolet_Spark_LS,_front_right,_09-07-2024.jpg	CC BY-SA 4.0	MercurySable99
chevrolet|aveo	5/57/2012_Chevrolet_Aveo_LTZ_1.4_Front.jpg	CC BY-SA 4.0	Vauxford
chevrolet|kalos	3/31/Chevrolet_Kalos_front.JPG	Public domain	M 93 (talk) 20:10, 21 January 2009 (UTC)
chevrolet|lacetti	0/0e/GM_Daewoo_Lacetti_5X_J200_Poly_Silver_(1).jpg	CC BY-SA 4.0	Damian B Oh
chevrolet|cruze	b/b4/2017_Chevrolet_Cruze_LT_in_Arctic_Blue_Metallic,_Front_Left.jpg	CC BY-SA 4.0	Elise240SX
chevrolet|captiva	b/b2/Chevrolet_Captiva_LTZ_2.2_D_4WD_(Facelift)_–_Frontansicht,_18._März_2012,_Wuppertal.jpg	CC BY-SA 3.0 de	M 93
chevrolet|trax	5/55/2013_Chevrolet_Trax_1.7_Automatic.jpg	CC BY-SA 4.0	Makizox
chevrolet|orlando	2/25/2013_Chevrolet_Orlando_1LT_in_Silver_Ice_Metallic,_Front_Left,_10-08-2022.jpg	CC BY-SA 4.0	Elise240SX
chevrolet|camaro	5/5e/2019_Chevrolet_Camaro_2SS_6.2L_front_3.16.19.jpg	CC BY-SA 4.0	Kevauto
chevrolet|corvette	a/a2/2021_Chevrolet_Corvette_C8.jpg	CC BY-SA 4.0	Calreyn88
chrysler|voyager	0/07/Chrysler_Voyager_front_20080419.jpg	CC BY-SA 3.0	Rudolf Stricker
chrysler|pt cruiser	1/1b/2006-2009_Chrysler_PT_Cruiser.jpg	Public domain	IFCAR
chrysler|300c	3/37/Chrysler-300C.jpg	Public domain	IFCAR
chrysler|crossfire	b/bb/2004_Chrysler_Crossfire_3.2.jpg	CC BY-SA 4.0	Vauxford
chrysler|neon	8/8c/2000-2002_Dodge_Neon_--_06-20-2011.jpg	Public domain	IFCAR
citroen|c1	6/69/2017_Citroen_C1_Flair_Puretech_1.2_Front.jpg	CC BY-SA 4.0	Vauxford
citroen|c2	9/9d/2009_Citroën_C2_in_Sport_Red,_front_left,_06-08-2025.jpg	CC0	Cutlass
citroen|c3	5/55/Citroën_C3_Hybrid_110_ë-DSC6_Max_(IV)_–_f_05042026.jpg	CC BY-SA 3.0 de	© M 93
citroen|c3 aircross	b/be/Citroën_ë-C3_Aircross_IMG_3525.jpg	CC BY-SA 4.0	Alexander Migl
citroen|c3 picasso	2/26/2010_Citroen_C3_Picasso_VTR_Plus_HDi_1.6_Front.jpg	CC BY-SA 4.0	Vauxford
citroen|c3 pluriel	7/73/2009_Citroën_C3_Pluriel_1.4_HDi.jpg	CC BY 4.0	Corvettec6r
citroen|c4	3/3b/Citroen_C4_(2020)_1X7A5851.jpg	CC BY-SA 4.0	Alexander Migl
citroen|c4 cactus	7/71/Citroen_C4_Cactus_(2018)_IMG_4062.jpg	CC BY-SA 4.0	Alexander Migl
citroen|c4 picasso	d/dd/2015_Citroën_C4_Picasso_(B7_MY15)_Exclusive_e-THP_wagon_(2015-06-15)_01.jpg	Public domain	OSX
citroen|c4 aircross	2/20/Citroën_C4_Aircross_HDi_150_Stop_&_Start_Exclusive_–_Frontansicht,_5._Mai_2012,_Düsseldorf.jpg	CC BY-SA 3.0 de	M 93
citroen|c5	e/ee/Citroën_C5_2008_Front_(cropped).jpg	CC BY-SA 4.0	Maarten
citroen|c5 aircross	0/0a/2022_Citroën_C5_Aircross_Automesse_Ludwigsburg_2024_IMG_1342.jpg	CC BY-SA 4.0	Alexander-93
citroen|c5 x	6/64/Citroën_C5_X_1X7A1546.jpg	CC BY-SA 4.0	Alexander-93
citroen|c6	8/8c/Citroën_C6_–_Frontansicht_(1),_26._März_2011,_Düsseldorf.jpg	Attribution	M 93
citroen|c8	2/26/Citroen_C8_front_20080328.jpg	CC BY-SA 3.0	Rudolf Stricker
citroen|ami	2/26/2021_Citroen_Ami.jpg	CC BY-SA 4.0	John K
citroen|berlingo	2/2a/Citroën_Berlingo_XL_BlueHDi_130_EAT8_Shine_XTR_(III)_–_f_02012021.jpg	CC BY-SA 3.0 de	© M 93
citroen|jumpy	d/d4/2016_Citroen_Dispatch_1000_BlueHDi_X_S_1.6_Front.jpg	CC BY-SA 4.0	Vauxford
citroen|jumper	c/c9/Citroën_Jumper_(2014)_IMG_0456.jpg	CC BY-SA 4.0	Alexander-93
citroen|nemo	2/27/Citroën_Nemo_Combi_Comfort_Plus_1.4_Multispace_front_20100711.jpg	Attribution	M 93
citroen|saxo	4/41/Citroen_Saxo_front_20071002.jpg	CC BY-SA 3.0	Rudolf Stricker
citroen|xsara	c/c5/Citroën_Xsara_in_St_Trond.jpg	CC BY-SA 3.0	Charles01
citroen|ax	7/7e/Citroen_AX_front_20080121.jpg	CC BY-SA 3.0	Rudolf Stricker
citroen|zx	2/21/Citroen_ZX_front_20080118.jpg	CC BY-SA 3.0	Rudolf Stricker
citroen|bx	3/3a/Citroen_BX_19_Digit_1985_Montlhery_Juin_12'.jpg	CC BY-SA 3.0	Lebubu93
citroen|xm	2/2c/1989_Citroen_XM_Nuccio_Bertone.jpg	Public domain	Unknown photographer
citroen|xantia	5/57/1996_Citroën_Xantia_VSX_hatchback_(2015-11-11)_01.jpg	Public domain	OSX
citroen|cx	b/b9/Citroen_CX_Prestige_long_wheel_base_2347cc_March_1983.JPG	CC BY-SA 3.0	Charles01
citroen|gs	6/6a/GS_Club_1971_bleu_Thasos_(cropped).jpg	CC BY-SA 4.0	Riri71
citroen|sm	b/b9/Citroen_SM_(1972)_-_15340846543.jpg	CC BY 2.0	SG2012
citroen|ds	f/f5/Bornholm_Rundt_2012_(2012-07-08),_by_Klugschnacker_modified.jpg	CC BY-SA 3.0	Klugschnacker
citroen|traction avant	4/4b/Tractionfr02.jpg	Public domain	Traction.fr
citroen|2cv	8/8a/Citroen_2CV_1X7A7979.jpg	CC BY-SA 4.0	Alexander Migl
citroen|dyane	e/ee/Citroën_Dyane_6._(1977).jpg	CC0	Txemari. (Navarra).
citroen|mehari	8/81/Citroën_Méhari_Nice_IMG_1269.jpg	CC BY-SA 4.0	Alexander Migl
citroen|visa	8/8c/1985_Citroen_Visa_11_RE_1.1_Front.jpg	CC BY-SA 4.0	Vauxford
citroen|lna	8/8f/Citroen_LN_bleu.jpg	CC BY-SA 3.0	unknown, affiliated with Garage de l'Est, digitally modified
citroen|c15	e/e4/Citroën_C15,_lower_end_version.jpg	CC BY-SA 3.0	Mr.choppers
citroen|c25	b/b3/Citroen_C25_(25724751148)_(cropped).jpg	CC0	Guillaume Vachey
citroen|hy	2/2e/Citroën_Typ_H_1981_grey_vl_TCE.jpg	CC BY-SA 3.0	Stahlkocher
cupra|ateca	9/95/Cupra_Ateca_at_IAA_2019_IMG_0545.jpg	CC BY-SA 4.0	Alexander Migl
cupra|formentor	9/9f/Cupra_Formentor_IMG_9668.jpg	CC BY-SA 4.0	Alexander-93
cupra|leon	e/e9/2021_Cupra_Leon_VZ1_TSi.jpg	CC BY-SA 4.0	Calreyn88
cupra|born	f/fa/Cupra_Born_–_f_03042026.jpg	CC BY-SA 3.0 de	© M 93
cupra|tavascan	4/43/Cupra_Tavascan_Endurance_–_f_18042026.jpg	CC BY-SA 3.0 de	© M 93
cupra|terramar	8/8b/Cupra_Terramar_VZ_DSC_8241.jpg	CC BY-SA 4.0	Alexander Migl
dacia|sandero	3/3e/2023_Dacia_Sandero_III_DSC_6012.jpg	CC BY-SA 4.0	Alexander-93
dacia|logan	d/d4/Dacia_Logan_2023_Front_2_(cropped).jpg	CC BY-SA 4.0	Mihnea Lazăr
dacia|duster	a/ab/Dacia_Duster_TCe_130_Extreme_(III)_–_f_13102024.jpg	CC BY-SA 3.0 de	© M 93
dacia|jogger	2/29/2023_Dacia_Jogger_DSC_7288.jpg	CC BY-SA 4.0	Alexander Migl
dacia|spring	0/0e/2023_Dacia_Spring_1X7A6327_(2).jpg	CC BY-SA 4.0	Alexander Migl
dacia|lodgy	5/51/Dacia_Lodgy,_Schaffen_Diest_Fly-Drive_2013.JPG	CC BY-SA 3.0	Robrob42
dacia|dokker	2/2a/2012_Dacia_Dokker.JPG	CC0	Corvettec6r
dacia|bigster	8/8d/Dacia_Bigster_DSC_8686.jpg	CC BY-SA 4.0	Alexander Migl
daewoo|matiz	b/b0/Daewoo_Matiz_20090815_front.JPG	Attribution	M 93
daewoo|lanos	1/19/Daewoo_Lanos_hatchback_--_04-22-2011_front.jpg	Public domain	IFCAR
daewoo|nubira	9/9f/1999_Daewoo_Nubira_(J100)_SE_sedan_(2015-07-03)_01.jpg	Public domain	OSX
daewoo|kalos	9/97/2003-2004_Daewoo_Kalos_(T200)_SE_5-door_hatchback_(2011-01-12).jpg	Public domain	OSX
daihatsu|terios	9/97/2018_Daihatsu_Terios_1.5_R_Deluxe_wagon_(F800RG;_01-12-2019),_South_Tangerang.jpg	CC BY-SA 4.0	Wilzz99
daihatsu|sirion	f/fa/2016_Daihatsu_Sirion_1.3_Sport_hatchback_(M602RS;_12-15-2018),_South_Tangerang.jpg	CC BY-SA 4.0	Wilzz99
daihatsu|cuore	d/dd/7th_generation_Daihatsu_Mira_01.jpg	CC0	TTTNIS
daihatsu|copen	8/88/Daihatsu_Copen_Robe.jpg	CC0	TTTNIS
daihatsu|feroza	3/3e/1990_Daihatsu_Feroza_1.6_EL-II_(F300).jpg	CC BY-SA 3.0	Mr.choppers
ds|ds 3	3/3b/Citroën_DS3_front_20100411.jpg	Attribution	M 93
ds|ds 3 crossback	7/7b/DS_3_Crossback_E-Tense_IMG_9617.jpg	CC BY-SA 4.0	Alexander-93
ds|ds 4	d/d7/Citroën_DS4_SoChic_–_Frontansicht,_16._März_2014,_Düsseldorf.jpg	CC BY-SA 3.0 de	M 93
ds|ds 5	c/cf/Citroën_DS5_HDi_165_SoChic_–_Frontansicht,_3._März_2012,_Düsseldorf.jpg	CC BY-SA 3.0 de	M 93
ds|ds 7	6/63/DS_7_Crossback_1X7A7254.jpg	CC BY-SA 4.0	Alexander-93
ds|ds 9	e/e0/2022_DS_9_Rivoli_Plus_E-Tense_PHEV_-_1598cc_1.6_(225PS)_Petrol_Hybrid_-_Black_-_05-2023,_Front.jpg	CC BY 4.0	Harvey Bold
ds|n 8	a/af/DS_Automobiles_N°8_AWD_Long_Range_Jules_Verne_–_f_19072025.jpg	CC BY-SA 3.0 de	© M 93
ferrari|roma	9/9d/2021_Ferrari_Roma_in_Rosso_Fiorano,_front_right.jpg	CC BY-SA 3.0	Mr.choppers
ferrari|amalfi	7/76/2026_Ferrari_Amalfi_in_Verde_Costiera,_front_right.jpg	CC BY-SA 4.0	Mr.choppers
ferrari|portofino	2/22/Ferrari_Portofino_M_IMG_4351.jpg	CC BY-SA 4.0	Alexander Migl
ferrari|california	a/ad/2013_Ferrari_California_4.3L_Hagerty_parking_lot_6.1.19.jpg	CC BY-SA 4.0	Kevauto
ferrari|296	4/46/2022_Ferrari_296_(cropped).jpg	CC BY-SA 4.0	Max Baillie
ferrari|488	7/7c/2018_Ferrari_488_GTB_Spider_S-A_3.9_Front.jpg	CC BY-SA 4.0	Vauxford
ferrari|458	0/04/Ferrari_458_Fort_Worth_June_2016_56_(Ferrari)_(cropped-2).jpg	CC BY-SA 4.0	Michael Barera
ferrari|f430	0/07/Ferrari_F430_-_Flickr_-_Alexandre_Prévot_(4)_(cropped).jpg	CC BY-SA 2.0	Alexandre Prévot from Nancy, France
ferrari|360	a/a7/Ferrari_360_Modena_-_Flickr_-_Alexandre_Prévot_(26)_(cropped).jpg	CC BY-SA 2.0	Alexandre Prévot from Nancy, France
ferrari|f355	b/b9/Ferrari_F355_Berlinetta_1X7A7333.jpg	CC BY-SA 4.0	Alexander-93
ferrari|348	8/8c/1992_Ferrari_348.jpg	CC BY-SA 4.0	Calreyn88
ferrari|testarossa	0/0c/Ferrari_Testarossa_IMG_3043.jpg	CC BY-SA 4.0	Alexander Migl
ferrari|328	7/74/Ferrari_328_GTS_-_Flickr_-_Alexandre_Prévot_(4)_(cropped).jpg	CC BY-SA 2.0	Alexandre Prévot from Nancy, France
ferrari|f8	f/f2/2020_Ferrari_F8_Tributo_3.9.jpg	CC BY-SA 4.0	Sam N
ferrari|sf90	4/45/Ferrari_SF90,_BAS_24,_Brussels_(P1170486-RR).jpg	CC BY-SA 4.0	Matti Blume
ferrari|812	2/28/2019_Ferrari_812_Superfast_S-A_6.5.jpg	CC BY-SA 4.0	Vauxford
ferrari|12cilindri	d/dd/2025_Ferrari_12Cilindri_in_Rosso_Imola,_front_left.jpg	CC BY-SA 4.0	Mr.choppers
ferrari|f12	7/79/Ferrari_F12berlinetta_IMG_2941.jpg	CC BY-SA 4.0	Alexander Migl
ferrari|599	5/59/2009_Ferrari_599_GTB_Fiorano_F1,_Rosso_Fiorano_-_front_right.jpg	CC BY-SA 3.0	Mr.choppers
ferrari|550	7/79/Paris_-_Bonhams_2016_-_Ferrari_550_Maranello_coupé_-_1999_-_005.jpg	CC BY-SA 4.0	Thesupermat
ferrari|612	1/1b/Ferrari_612_Scaglietti_-_Flickr_-_Alexandre_Prévot_(16)_(cropped).jpg	CC BY-SA 2.0	Alexandre Prévot from Nancy, France
ferrari|ff	f/fd/2013_Ferrari_FF,_Blu_TdF,_front_left.jpg	CC BY-SA 3.0	Mr.choppers
ferrari|gtc4lusso	2/24/Ferrari_GTC4Lusso_IMG_4353.jpg	CC BY-SA 4.0	Alexander Migl
ferrari|purosangue	c/cb/Ferrari_Purosangue_DSC_7008.jpg	CC BY-SA 4.0	Alexander Migl
ferrari|f40	c/cb/F40_Ferrari_20090509.jpg	CC BY-SA 3.0	Will ainsworth
ferrari|f50	a/a5/1999_Ferrari_F50.jpg	CC BY-SA 4.0	MrWalkr
ferrari|enzo	c/ce/Orange_Enzo_Ferrari_(7191948164).jpg	CC BY 2.0	Axion23
ferrari|laferrari	e/e5/LaFerrari_in_Beverly_Hills_(14563979888).jpg	CC BY 2.0	Axion23
ferrari|f80	7/7f/FerrariF80_(resized)_(cropped).jpg	CC0	Pauls.127
fiat|500	b/b5/Fiat_500_1.2_Lounge_(2019)_(54810640574).jpg	CC0	Charles from Port Chester, New York
fiat|500l	e/ea/2014_Fiat_500L_Lounge_1.4.jpg	CC BY-SA 4.0	Vauxford
fiat|500x	f/f7/2017_Fiat_500X_POP_Star_Multiair_1.4_Front.jpg	CC BY-SA 4.0	Vauxford
fiat|600	4/4a/Fiat_600e_IMG_9948.jpg	CC BY-SA 4.0	Alexander-93
fiat|panda	d/d2/2018_Fiat_Panda_Easy_1.2.jpg	CC BY-SA 4.0	Vauxford
fiat|punto	b/bd/Fiat_Punto_2012_5door_front.JPG	CC0	Corvettec6r
fiat|tipo	5/5a/Fiat_Tipo_66_reg.jpg	CC BY-SA 4.0	Wheatley Hill
fiat|bravo	7/72/Fiat_Bravo_II_front_20100501.jpg	Attribution	M 93
fiat|stilo	2/2d/Fiat_Stilo_front_20080711.jpg	Attribution	Rudolf Stricker
fiat|uno	4/49/Fiat_Uno_1.0_45.i.e_Turbo_Type_146_Rosso_(2).jpg	CC BY-SA 4.0	Damian B Oh
fiat|cinquecento	3/33/Fiat_Cinquecento_front_20081127.jpg	Attribution	Rudolf Stricker
fiat|seicento	8/82/Fiat_Seicento_front_20080224.jpg	CC BY-SA 3.0	Rudolf Stricker
fiat|brava	7/7b/Fiat_Brava_1.4_12V.jpg	CC BY 4.0	Corvettec6r
fiat|multipla	a/a2/Fiat_Multipla_front_20080825.jpg	Attribution	Rudolf Stricker
fiat|doblo	a/aa/Fiat_Doblo_(22707961995).jpg	CC BY 2.0	TuRbO_J from Adelaide, Australia
fiat|fiorino	e/e3/Fiat_Fiorino_2008_front.jpg	CC BY-SA 3.0	M 93
fiat|ducato	d/d2/Fiat_e-Ducato_1X7A0350.jpg	CC BY-SA 4.0	Alexander Migl
fiat|scudo	3/34/Fiat_Scudo_(2022)_1X7A0336.jpg	CC BY-SA 4.0	Alexander Migl
fiat|idea	2/25/Fiat_Idea_front_20071102.jpg	CC BY-SA 3.0	Rudolf Stricker
fiat|croma	c/c5/2010_Fiat_Croma_facelift.JPG	Public domain	Corvettec6r
fiat|barchetta	c/c0/Fiat_Barchetta_–_Frontansicht,_3._Juni_2011,_Wülfrath.jpg	CC BY-SA 3.0 de	M 93
fiat|coupe	e/ed/1999_FIAT_Coupe_20V_Turbo_Plus.jpg	CC BY 2.0	The Car Spy
fiat|124	7/7a/Fiat124Luc106.jpg	Public domain	User:Luc106
fiat|x1 9	4/45/Nationale_oldtimerdag_Zandvoort_2010,_1978_FIAT_X1-9,_51-VV-18_pic2.JPG	CC0	Alf van Beem
fiat|126	4/45/1973_Fiat_126_IMG_7855.jpg	CC BY-SA 2.0	Tony Harrison
fiat|127	f/f2/Fiat_127_(cropped).jpg	CC BY 2.0	nakhon100
fiat|128	9/91/A1114603.JPG	CC0	Alf van Beem
fiat|131	e/eb/1976_Fiat_131_S_1600_(13939009329).jpg	CC BY 2.0	davocano
fiat|850	6/6a/Fiat_850_at_Schaffen-Diest_(2017).jpg	CC BY-SA 4.0	Charles01
fiat|topolino	d/d7/Fiat_Topolino_(2023)_IMG_0749.jpg	CC BY-SA 4.0	Alexander-93
fiat|ritmo	0/0b/Fiat_Ritmo_75CL_(8998214735).jpg	CC BY 2.0	nakhon100
ford|fiesta	a/a7/Ford_Fiesta_ST-Line_(VII,_Facelift)_–_f_30012023.jpg	CC BY-SA 3.0 de	© M 93
ford|focus	7/75/2018_Ford_Focus_ST-Line_X_1.0.jpg	CC BY-SA 4.0	Vauxford
ford|ka	c/c2/1997_Ford_Ka_1.3_Front.jpg	CC BY-SA 4.0	Vauxford
ford|puma	0/02/2020_Ford_Puma_ST-Line_X_EcoBoost_Hybrid_1.0_Front.jpg	CC BY-SA 4.0	Vauxford
ford|kuga	8/83/2020_Ford_Kuga_Titanium_First_Edition_EcoBlue_1.5.jpg	CC BY-SA 4.0	Vauxford
ford|ecosport	4/44/2018_Ford_Ecosport_ST-Line_TDCi_1.5.jpg	CC BY-SA 4.0	Vauxford
ford|mondeo	c/c2/Ford_Mondeo_Turnier_2.0_EcoBlue_ST-Line_(V,_Facelift)_–_f_18042021.jpg	CC BY-SA 3.0 de	© M 93
ford|fusion	4/4d/Ford_Fusion_front_20080222.jpg	CC BY-SA 3.0	Rudolf Stricker
ford|c max	9/9d/Ford_C-Max_1.6_TDCi_Trend_(II)_–_Frontansicht_(1),_30._Juli_2011,_Mettmann.jpg	CC BY-SA 3.0 de	M 93
ford|b max	e/ed/Ford_B-Max_Titanium_–_Frontansicht,_22._Februar_2014,_Ratingen.jpg	CC BY-SA 3.0 de	M 93
ford|s max	1/19/2018_Ford_S-Max_Vignale_TDCi_2.0.jpg	CC BY-SA 4.0	Vauxford
ford|galaxy	2/23/2016_Ford_Galaxy_Titanium_TDCi_2.0_Front.jpg	CC BY-SA 4.0	Vauxford
ford|escort	3/3c/Ford_Escort_Mk5_(1990-1992).jpg	CC BY 2.5 it	Fordescort at Italian Wikipedia
ford|sierra	3/33/Ford_Sierra_CLX_1988_zweitürig.jpg	CC BY-SA 3.0	Norbert Schnitzler
ford|capri	7/7f/1978_Ford_Capri_MK3_(25595512244)_(shadow_enhance_etc).jpg	CC BY 2.0	TuRbO_J from Adelaide, Australia
ford|cortina	6/6b/Ford_Cortina_KTO959E.jpg	CC BY-SA 2.0	Duncan Harris
ford|anglia	b/bb/1960_Ford_105E_Anglia,_licence_AL-17-79,_pic6.JPG	CC0	Alf van Beem
ford|orion	2/2f/Ford_Orion_front_20071031.jpg	CC BY-SA 3.0	Rudolf Stricker
ford|scorpio	7/73/1997_Ford_Scorpio_2.3_Ghia_(13011471365).jpg	CC BY 2.0	Kieran White from Manchester, England
ford|probe	2/2c/2nd_Ford_Probe_GT.jpg	Public domain	IFCAR
ford|cougar	9/9b/2001_Ford_Cougar_2_2.5_Front.jpg	CC BY-SA 4.0	Vauxford
ford|streetka	d/db/Ford_StreetKa_(2003–2005)_front_MJ.JPG	CC BY-SA 3.0	No machine-readable author provided. M 93 assumed (based on 
ford|mustang	9/9c/Ford_Mustang_VII_GT_Rutesheimer_Autoschau_2025_DSC_9234.jpg	CC BY-SA 4.0	Alexander Migl
ford|mustang mach e	4/49/2021_Ford_Mustang_Mach-E_Standard_Range_Front.jpg	CC BY-SA 4.0	Vauxford
ford|explorer	9/94/Ford_Explorer_EV_IAA_2023_1X7A0565.jpg	CC BY-SA 4.0	Alexander-93
ford|edge	8/8d/2019_Ford_Edge_SEL_EcoBoost_AWD_2.0L_front_4.6.19.jpg	CC BY-SA 4.0	Kevauto
ford|ranger	2/28/Ford_Ranger_(T6,_P703)_Wildtrak_IMG_7320.jpg	CC BY-SA 4.0	Alexander-93
ford|transit	8/88/2016_Ford_Transit_350_2.2.jpg	CC BY-SA 4.0	Vauxford
ford|transit connect	7/7f/Ford_Transit_Connect_(3rd_generation)_IMG_3395.jpg	CC BY-SA 4.0	Alexander Migl
ford|transit courier	6/6c/2024_Ford_Transit_Courier_Limited_-_Cactus_Grey_-_03-02-2024,_Front_Left.jpg	CC BY-SA 4.0	DieselFordMondeo
ford|model t	1/12/1925_Ford_Model_T_touring.jpg	Public domain	ModelTMitch
ford|gt	1/1f/Ford_GT_2018_and_Ford_GT_1968_at_Legendy_2019_in_Prague_(cropped).jpg	CC BY-SA 4.0	Jiří Sedláček
honda|civic	1/1a/Honda_Civic_e-HEV_Sport_(XI)_–_f_30062024.jpg	CC BY-SA 3.0 de	© M 93
honda|jazz	7/7a/Honda_Jazz_e-HEV_Crosstar_Advance_(IV)_–_f_31122024.jpg	CC BY-SA 3.0 de	© M 93
honda|cr v	1/1b/Honda_CR-V_e-HEV_Elegance_AWD_(VI)_–_f_14072024.jpg	CC BY-SA 3.0 de	© M 93
honda|hr v	7/71/2023_Honda_HR-V_Advance_i-MMD_CVT_1.5.jpg	CC BY-SA 4.0	Vauxford
honda|accord	4/48/Honda_Accord_VIII_Tourer_(seit_2008)_front-1_MJ.JPG	CC BY-SA 3.0	No machine-readable author provided. M 93 assumed (based on 
honda|e	1/16/Honda_e_Advance_–_f_18102020.jpg	CC BY-SA 3.0 de	© M 93
honda|e ny1	6/64/Honda_HR-V_eHEV_Advance_(III)_–_f_31122023.jpg	CC BY-SA 3.0 de	© M 93
honda|zr v	7/75/Honda_ZR-V_e-HEV_Advance_–_f_14072024.jpg	CC BY-SA 3.0 de	© M 93
honda|insight	e/e7/2019-2020_Honda_Insight_EX_1.5_6AA-ZE4_(20220910).jpg	CC BY-SA 4.0	オーバードライブ83
honda|fr v	3/32/2007_Honda_FR-V_ES_i-CTDi_2.2.jpg	CC BY-SA 4.0	Vauxford
honda|prelude	0/01/1998_Honda_Prelude_VTi_Automatic_2.2_Front.jpg	CC BY-SA 4.0	Vauxford
honda|crx	2/20/Honda_CR-X_1987.jpg	CC BY-SA 3.0	韋駄天狗
honda|cr z	c/c7/2014_Honda_CR-Z_Sport-T_i-VTEC_1.5_Front.jpg	CC BY-SA 4.0	Vauxford
honda|integra	8/8a/2002_Honda_Integra_(DC5)_Special_Edition_coupe_(2015-07-24)_01.jpg	Public domain	OSX
honda|legend	e/e2/2015-2018_Honda_Legend_Hybrid_EX_4WD_3.5_DAA-KC2_(20220911).jpg	CC BY-SA 4.0	オーバードライブ83
honda|s2000	d/dc/HondaS2000-004.jpg	CC BY 2.5	Rich Niewiroski Jr.
honda|nsx	2/21/AcuraNSX-05-cropped.jpg	CC BY 2.0	Travis Rigel Lukas Hornung
honda|concerto	4/41/1989_Honda_Concerto_(MA2)_EX-i_hatchback_(2015-07-14)_01.jpg	Public domain	OSX
hyundai|i10	4/44/Hyundai_i10_1.0_Intro_(III)_–_f_03012021.jpg	CC BY-SA 3.0 de	© M 93
hyundai|i20	e/ea/Hyundai_i20_(III,_Facelift)_–_f_11102025.jpg	CC BY-SA 3.0 de	© M 93
hyundai|i30	7/75/2018_Hyundai_i30_SE_Nav_T-GDi_1.3_Front.jpg	CC BY-SA 4.0	Vauxford
hyundai|i40	6/63/2012-2015_Hyundai_i40_(VF2)_Active_2.0_sedan_(2018-10-12)_01.jpg	CC BY-SA 4.0	EurovisionNim
hyundai|kona	a/ac/Hyundai_Kona_N_Line_(SX2)_DSC_8250.jpg	CC BY-SA 4.0	Alexander Migl
hyundai|bayon	9/94/2021_Hyundai_Bayon_Premium_T-GDi_MHEV_1.0_(1).jpg	CC BY-SA 4.0	Vauxford
hyundai|tucson	6/61/Hyundai_Tucson_1.6_T-GDI_PHEV_Prime_(IV)_–_f_05072025.jpg	CC BY-SA 3.0 de	© M 93
hyundai|santa fe	e/e6/2024_Hyundai_Santa_Fe_Luxury_AWD_in_Hampton_Grey,_front_left,_2024-06-30.jpg	CC BY-SA 4.0	Elise240SX
hyundai|ix35	4/45/Hyundai_ix35_front_20100328.jpg	Attribution	M 93
hyundai|ix20	c/c7/2014_Hyundai_ix20_Active_-_1396cc_1.4_(90PS)_Petrol_-_White_-_07-2024,_Front.jpg	CC0	Harvey Bold
hyundai|getz	2/28/Hyundai_Getz_-_Flickr_-_mick_-_Lumix.jpg	CC BY 2.0	Mick from Northamptonshire, England
hyundai|atos	f/fb/Hyundai_Atos_1.0_GL_2000.jpg	CC BY-SA 2.0	order_242 from Chile
hyundai|accent	9/9d/2019_Hyundai_Accent_1.6L,_front_10.8.19.jpg	CC BY-SA 4.0	Kevauto
hyundai|elantra	a/a4/2023_Hyundai_Elantra_Limited_in_Silver,_front_left,_04-04-2026.jpg	CC0	Cutlass
hyundai|coupe	e/ed/2007_Hyundai_Tiburon_-_USA_(cropped).jpg	CC BY-SA 2.0	Cryostasis
hyundai|matrix	2/27/2001-2004_Hyundai_Elantra_LaVita_(FC)_GLS_hatchback_(2011-11-18)_01.jpg	Public domain	OSX
hyundai|veloster	f/f7/2019_Hyundai_Veloster_Turbo_in_Ignite_Flame,_Front_Left,_06-26-2022.jpg	CC BY-SA 4.0	Elise240SX
hyundai|terracan	6/63/Hyundai_Terracan_pre-facelift_front.jpg	CC BY-SA 3.0	M 93
hyundai|galloper	f/f4/Hyundai_Galloper_XL_2.5d_Turbo_Wagon_1996_(15767100351).jpg	CC BY-SA 2.0	order_242 from Chile
hyundai|ioniq	1/1a/Hyundai_IONIQ_electric_Premium_–_Frontansicht,_7._Mai_2017,_Düsseldorf.jpg	CC BY-SA 3.0 de	© M 93
hyundai|ioniq 5	8/85/Hyundai_Ioniq_5_AWD_Techniq-Paket_–_f_31122024.jpg	CC BY-SA 3.0 de	© M 93
hyundai|ioniq 6	9/96/2023_Hyundai_Ioniq_6_Limited,_front_4.27.23.jpg	CC BY-SA 4.0	Kevauto
hyundai|ioniq 9	9/90/Hyundai_Ioniq_9_IMG_5950.jpg	CC BY-SA 4.0	Alexander Migl
hyundai|inster	d/d5/Hyundai_Inster_Prime_–_f_14022026.jpg	CC BY-SA 3.0 de	© M 93
hyundai|h 1	8/8f/2012_Hyundai_H-1_(first_facelift).jpg	CC BY-SA 4.0	Alex Neman
hyundai|nexo	e/e6/Hyundai_Nexo_IAA_2021_1X7A0241.jpg	CC BY-SA 4.0	Alexander Migl
hyundai|h100	5/53/Hyundai_H100.JPG	Public domain	Bull-Doser at English Wikipedia
jaguar|xf	3/37/Jaguar_XF_--_11-26-2011.jpg	Public domain	IFCAR
jaguar|xe	b/b5/2019_Jaguar_XE_S_Automatic_2.0.jpg	CC BY-SA 4.0	Vauxford
jaguar|xj	d/d3/Jaguar_XJ_vs._Jetman_-_World-First_Desert_Drag_Race_(22928441043)_(cropped).jpg	CC BY 2.0	Jaguar MENA
jaguar|x type	3/35/Jaguar_X-TYPE.jpg	Public domain	TTTNIS
jaguar|s type	b/b7/2002-2004_Jaguar_S-Type_(X202)_2.5_sedan_(2010-05-19).jpg	Public domain	OSX
jaguar|f type	d/d5/2017_Jaguar_F-Type_V6_R-Dynamic_Automatic_3.0_Front.jpg	CC BY-SA 4.0	Vauxford
jaguar|xk	c/c9/Coupé_Jaguar_XKR_(X150)_ventral.jpg	CC BY-SA 4.0	Didier Descouens
jaguar|xjs	8/8a/1989_Jaguar_XJS_Convertible_in_Signal_Red,_front_left.jpg	CC BY-SA 3.0	Mr.choppers
jaguar|f pace	1/1f/Jaguar_F-Pace_AWD_20d_registered_March_2019_1999cc_01_(cropped).jpg	CC BY-SA 4.0	Charles01
jaguar|e pace	1/1b/Jaguar_E-Pace_D180_AWD_S_–_Frontansicht,_24._Juni_2018_Düsseldorf.jpg	CC BY-SA 3.0 de	© M 93
jaguar|i pace	3/37/2018_Jaguar_I-Pace_EV400_AWD_Front.jpg	CC BY-SA 4.0	Vauxford
jaguar|e type	6/6d/Jaguar_E-Type_Series_1_3.8_Litre_1961.jpg	CC BY-SA 4.0	DeFacto
jaguar|mark 2	0/00/Jaguar_Mk_2_3.4_(1964)_-_14938353694.jpg	CC BY 2.0	SG2012
jaguar|xj220	4/48/JaguarXJ220.jpg	CC BY 2.0	Brian Snelson
jeep|renegade	2/2e/Jeep_Renegade_1.6_MultiJet_2WD_Longitude_–_Frontansicht,_9._November_2014,_Düsseldorf.jpg	CC BY-SA 3.0 de	M 93
jeep|compass	9/9a/Jeep_Compass_e_(J4U)_IMG_6588.jpg	CC BY-SA 4.0	Alexander Migl
jeep|avenger	a/a4/Jeep_Avenger_Elektro_Summit_–_f_18052025.jpg	CC BY-SA 3.0 de	© M 93
jeep|cherokee	2/26/26_Jeep_Cherokee_Limited_AZIAS.jpg	CC0	HJUdall
jeep|grand cherokee	6/6c/2022_Jeep_Grand_Cherokee_Summit_Reserve_4x4_in_Bright_White,_Front_Left,_01-16-2022.jpg	CC BY-SA 4.0	Elise240SX
jeep|wrangler	b/b9/2018_Jeep_Wrangler_Sahara_Unlimited_Multijet_2.1_Front.jpg	CC BY-SA 4.0	Vauxford
jeep|cj	e/ec/1945-49_Willys_CJ-2A_(8516773565).jpg	CC BY 2.0	David Berry from Rohnert Park CA, USA
jeep|willys	4/4e/Willys_M606_Jeep.jpg	CC BY-SA 4.0	JoachimKohler-HB
jeep|commander	e/e7/Jeep-Commander.jpg	Public domain	IFCAR
jeep|patriot	b/b7/Jeep_Patriot.jpg	Public domain	IFCAR
jeep|gladiator	a/a1/Jeep_Gladiator_(JT)_1X7A0017.jpg	CC BY-SA 4.0	Alexander Migl
kia|picanto	8/8d/2018_Kia_Picanto_3_Automatic_1.2_Front.jpg	CC BY-SA 4.0	Vauxford
kia|rio	c/c4/2021_Kia_Rio_3_MHEV_facelift_1.0.jpg	CC BY-SA 4.0	Vauxford
kia|ceed	c/c6/2018_Kia_Ceed_First_Edition_1.4_Front.jpg	CC BY-SA 4.0	Vauxford
kia|stonic	7/74/2017_Kia_Stonic_First_Edition_1.0.jpg	CC BY-SA 4.0	Vauxford
kia|sportage	5/5d/2025_Kia_Sportage_S_front_only.jpg	CC BY-SA 4.0	LuvsMG481
kia|sorento	8/84/2024_Kia_Sorento_X-Line_SX_Prestige_(facelift),_front_12.20.24.jpg	CC BY-SA 4.0	Kevauto
kia|niro	d/d6/Kia_Niro_(SG2)_PHEV_Leonberg_2022_1X7A0474.jpg	CC BY-SA 4.0	Alexander Migl
kia|soul	1/1a/2023_Kia_Soul_GT-Line_(facelift),_front_12.11.22.jpg	CC BY-SA 4.0	Kevauto
kia|venga	3/3f/2011_Kia_Venga_3_1.4_Front.jpg	CC BY-SA 4.0	Vauxford
kia|carens	3/30/2016_Kia_Rondo_LX_Value_in_Sterling_Metallic,_Front_Right,_05-18-2023.jpg	CC BY-SA 4.0	Elise240SX
kia|carnival	a/a7/2025_Kia_Carnival_Hybrid_EX,_front_right,_10-12-2025.jpg	CC BY-SA 4.0	MercurySable99
kia|optima	f/ff/2022_Kia_K5_GT-Line_in_Pacific_Blue,_Front_Left,_09-05-2022.jpg	CC BY-SA 4.0	Elise240SX
kia|stinger	0/03/Kia_Stinger_Facelift_IMG_4468.jpg	CC BY-SA 4.0	Alexander Migl
kia|ev2	d/d7/Kia_EV2_IMG_8443.jpg	CC BY-SA 4.0	Alexander Migl
kia|ev3	a/a8/Kia_EV3_GT-Line_Automesse_Ludwigsburg_2025_DSC_2635_(cropped).jpg	CC BY-SA 4.0	Alexander Migl
kia|ev4	2/27/Kia_EV4_sedan_IMG_9635.jpg	CC BY-SA 4.0	Alexander Migl
kia|ev5	c/c5/2024_Kia_EV5_Earth_Exclusive_AWD_(Thailand)_front_view.png	CC BY 3.0	iMoD Official
kia|ev6	d/d9/2021_Kia_EV6_GT-Line_S.jpg	CC BY-SA 4.0	Vauxford
kia|ev9	e/e0/Kia_EV9_1X7A2472.jpg	CC BY-SA 4.0	Alexander-93
kia|magentis	3/3d/Kia_Magentis_front.jpg	CC BY-SA 3.0	M 93
koenigsegg|agera	1/17/Agera_RST_Koenigsegg.jpg	CC BY-SA 4.0	MrWalkr
koenigsegg|regera	b/b6/Regera_(light_gradient).png	CC BY 4.0	Aab254
koenigsegg|jesko	9/9f/GIMS_2019,_Le_Grand-Saconnex_(GIMS0833).jpg	CC BY-SA 4.0	Matti Blume
koenigsegg|gemera	9/9f/Koenigsegg_Gemera.jpg	CC BY-SA 4.0	MrWalkr
koenigsegg|ccx	0/0b/Koenigsegg_CCX_-_Flickr_-_Alexandre_Prévot_(11).jpg	CC BY-SA 2.0	Alexandre Prévot from Nancy, France
lamborghini|huracan	c/ca/2017_Lamborghini_Huracan_LP610.jpg	CC BY-SA 4.0	MrWalkr
lamborghini|urus	f/f1/Lamborghini_Urus_SE_DSC_8524.jpg	CC BY-SA 4.0	Alexander Migl
lamborghini|aventador	e/ed/Lamborghini_Aventador_S_(44554).jpg	CC BY-SA 4.0	Calreyn88
lamborghini|revuelto	1/13/Lamborghini_Revuelto_DSC_6985_(cropped).jpg	CC BY-SA 4.0	Alexander Migl
lamborghini|temerario	c/cf/Lamborghini_Temerario_IMG_5361.jpg	CC BY-SA 4.0	Alexander Migl
lamborghini|gallardo	8/81/Lamborghini_Superleggera-20180708.jpg	CC BY-SA 4.0	JoachimKohler-HB
lamborghini|murcielago	5/53/Lamborghini_Murciélago_LP-640_-_Flickr_-_Alexandre_Prévot_(40).jpg	CC BY-SA 2.0	Alexandre Prévot from Nancy, France
lamborghini|diablo	d/d3/1995_Lamborghini_Diablo_SE_30.jpg	CC BY-SA 4.0	MrWalkr
lamborghini|countach	4/48/Lamborghini_Countach_-_Flickr_-_exfordy_(2)_(cropped-2).jpg	CC BY 2.0	Brian Snelson from Hockley, Essex, England
lamborghini|miura	e/e0/1971_Lamborghini_Miura_P400_SV.jpg	CC BY-SA 4.0	Chelsea Jay
lancia|ypsilon	2/25/Lancia_Ypsilon_(2024)_Front_1_(cropped)_(cropped).jpg	CC BY-SA 4.0	Mihnea Lazăr
lancia|delta	0/08/Lancia_Delta_LX_2012_02.jpg	CC BY-SA 2.0	Tony Harrison from Farnborough, UK
lancia|musa	f/f3/Lancia_Musa_20090301_front.jpg	Public domain	M 93
lancia|thesis	d/d1/Lancia_Thesis_Centenario_-_Grigio_Palladio_(cropped).jpg	CC BY-SA 4.0	Giovanni Colombraro
lancia|thema	d/d2/1989_Lancia_Thema_i.e._Turbo_(8870393533)_(cropped).jpg	CC BY 2.0	Niels de Wit from Lunteren, The Netherlands
lancia|lybra	8/8f/Lybra_OE_wheels_(cropped).jpg	CC0	Viktor.Matyus
lancia|kappa	3/37/Lancia_Kappa_coloured_front_20110306.jpg	Attribution	Rudolf Stricker
lancia|phedra	8/82/Lancia_Phedra_front_20071105.jpg	CC BY-SA 3.0	Rudolf Stricker
lancia|fulvia	d/d5/Lancia_Motor_Club_AGM_2011_DSC_4294_-_Flickr_-_tonylanciabeta_(cropped).jpg	CC BY-SA 2.0	Tony Harrison from Farnborough, UK
lancia|stratos	8/83/1974_Lancia_Stratos_Stradale_at_Greenwich_2021,_front_left.jpg	CC BY-SA 3.0	Mr.choppers
lancia|beta	a/a0/1977_Lancia_Beta_Berlina_S2_1.6.jpg	CC BY-SA 4.0	Vauxford
lancia|dedra	e/e0/Lancia_Dedra_Sedan.jpg	CC BY-SA 2.0	https://www.flickr.com/photos/tonysphotos/
land rover|defender	4/41/2015_Land_Rover_Defender_(L316_MY15)_90_3-door_wagon_(2015-10-24)_01.jpg	Public domain	OSX
land rover|discovery	e/e1/2018_Land_Rover_Discovery_Luxury_HSE_TD6_3.0_Front.jpg	CC BY-SA 4.0	Vauxford
land rover|discovery sport	2/27/2016_Land_Rover_Discovery_Sport_SE_Tech_T_2.0_Front.jpg	CC BY-SA 4.0	Vauxford
land rover|freelander	2/27/2013_Land_Rover_Freelander_Dynamic_SD4_Automatic_2.2_Front.jpg	CC BY-SA 4.0	Vauxford
land rover|range rover	1/17/2022_Land_Rover_Range_Rover_SE_P440e_AWD_Automatic_3.0_Front.jpg	CC BY-SA 4.0	Vauxford
land rover|range rover sport	a/aa/2015_Land_Rover_Range_Rover_Sport_HSE_3.0_Front.jpg	CC BY-SA 4.0	Vauxford
land rover|range rover evoque	8/84/2019_Land_Rover_Range_Rover_Evoque_R-Dynamic_2.0.jpg	CC BY-SA 4.0	Vauxford
land rover|range rover velar	9/9d/2017_Land_Rover_Range_Rover_Velar_First_Edition_D3_3.0_Front.jpg	CC BY-SA 4.0	Vauxford
lexus|ct	2/23/2018_Lexus_CT_200h_Premier_CVT_1.8_Front.jpg	CC BY-SA 4.0	Vauxford
lexus|is	d/dc/2021_Lexus_IS300_F-Sport,_Front_Left,_10-10-2021.jpg	CC BY-SA 4.0	Elise240SX
lexus|es	7/7c/Lexus_ES_350_(GSZ10)_IMG_4332.jpg	CC BY-SA 4.0	Alexander Migl
lexus|gs	0/02/Lexus_GS_450h_F_Sport_–_Frontansicht,_17._Juni_2012,_Düsseldorf.jpg	CC BY-SA 3.0 de	Lexus_GS_450h_F_Sport_(IV)_–_Frontansicht,_17._Juni_2012,_Dü
lexus|ls	5/5a/2019_Lexus_LS_500_AWD_beige,_front_Hagerty_6.1.19.jpg	CC BY-SA 4.0	Kevauto
lexus|ux	9/9b/Lexus_UX_250h_IMG_2810.jpg	CC BY-SA 4.0	Alexander Migl
lexus|nx	a/ac/2023_Lexus_NX_450h,_front_4.5.23.jpg	CC BY-SA 4.0	Kevauto
lexus|rx	a/af/Lexus_RX_500h_F_SPORT+_(V)_–_f_14072024.jpg	CC BY-SA 3.0 de	© M 93
lexus|lbx	a/a6/2024_Lexus_LBX_Relax_in_Sonic_Quartz,_front_right.jpg	CC BY-SA 4.0	Mr.choppers
lexus|rz	8/81/Lexus_RZ_300e_(XEBM10)_IMG_6622.jpg	CC BY-SA 4.0	Alexander Migl
lexus|rc	7/7f/2018_Lexus_RC_300h_F_Sport_LSS+_CVT_2.5.jpg	CC BY-SA 4.0	Vauxford
lexus|lc	8/89/2023_Lexus_LC500_in_Atomic_Silver,_front_left.jpg	CC BY-SA 3.0	Mr.choppers
lexus|sc	f/f6/Lexus_SC_430_Tiger_Eye_Mica.jpg	CC BY 3.0	Altair78
lexus|lfa	8/82/Lexus_LFA_001.JPG	CC BY-SA 3.0	Tennen-Gas
lotus|elise	e/e6/Lotus_Elise_Club_Racer_(front_quarter).jpg	CC BY-SA 3.0	Overlaet
lotus|exige	4/47/Lotus_Exige_Sport_380.jpg	CC BY-SA 4.0	Arthouse.de
lotus|evora	2/26/2017_Lotus_Evora_400,_sky_blue,_front_left.jpg	CC BY-SA 3.0	Mr.choppers
lotus|emira	b/bb/2025_Lotus_Emira_V6_in_Vivid_Red,_front_right.jpg	CC BY-SA 4.0	Mr.choppers
lotus|esprit	4/4d/1999_Lotus_Esprit_V8_type_918.jpg	CC BY-SA 3.0	Mr.choppers
lotus|europa	f/f5/Lotus_Europa_-_Flickr_-_exfordy_(2).jpg	CC BY 2.0	Brian Snelson from Hockley, Essex, England
lotus|elan	6/60/Lotus_Elan_Sprint_1972.jpg	CC BY-SA 4.0	Calreyn88
lotus|eletre	3/39/Lotus_Eletre_Automesse_Ludwigsburg_2025_DSC_2658.jpg	CC BY-SA 4.0	Alexander Migl
lotus|emeya	2/2c/Lotus_Emeya_IMG_4142.jpg	CC BY-SA 4.0	Alexander-93
lotus|seven	f/ff/Lotus7Series1.jpg	CC BY 2.0	Brian Snelson
maserati|ghibli	7/7b/MASERATI_GHIBLI_(M157)_China_(10).jpg	CC BY-SA 4.0	Dinkun Chen
maserati|levante	5/5f/Maserati_Levante_S_(01).jpg	CC BY-SA 2.0	Alexandre Prévot from Nancy, France
maserati|quattroporte	d/d1/2015_Maserati_Quattroporte_DV6_Automatic_3.0_Front.jpg	CC BY-SA 4.0	Vauxford
maserati|granturismo	0/00/Maserati_GranTurismo_Trofeo_1X7A0828.jpg	CC BY-SA 4.0	Alexander-93
maserati|grancabrio	b/be/Maserati_GranCabrio_Auto_2011.jpg	CC BY-SA 4.0	Calreyn88
maserati|grecale	5/57/Maserati_Grecale_GT_1X7A6371.jpg	CC BY-SA 4.0	Alexander Migl
maserati|mc20	b/bb/Maserati_MC20_IAA_2021_1X7A0087.jpg	CC BY-SA 4.0	Alexander Migl
maserati|3200 gt	a/a9/Maserati_3200_GT_registered_April_2002_3217cc.jpg	CC BY-SA 4.0	Charles01
maserati|biturbo	4/45/1985_Maserati_Biturbo_E,_front_left_(US).jpg	CC BY-SA 3.0	Mr.choppers
mazda|mazda2	8/8f/2023_Mazda2_(DJ)_1X7A2488.jpg	CC BY-SA 4.0	Alexander-93
mazda|mazda3	2/2a/Mazda3_SKYACTIV-G.jpg	CC0	TTTNIS
mazda|mazda5	0/07/MAZDA5,MAZDA_PREMACY_(CW)_China_(5).jpg	CC BY-SA 4.0	Dinkun Chen
mazda|mazda6	e/ea/2018_Mazda6_Sport_NAV+_Diesel_2.2_Front.jpg	CC BY-SA 4.0	Vauxford
mazda|mx 5	9/95/Mazda_Roadster_(MX-5)_by_Negawa_Bridge_(cropped).jpg	CC BY-SA 4.0	根川大橋 (Negawa Ohashi)
mazda|mx 30	f/fb/2021_Mazda_MX-30_Front.jpg	CC BY-SA 4.0	Vauxford
mazda|cx 3	e/e8/2017_Mazda_CX-3_Sport_NAV_Automatic_2.0_Front.jpg	CC BY-SA 4.0	Vauxford
mazda|cx 30	b/b2/Mazda_CX-30_Touring,_2020_front.jpg	CC BY-SA 4.0	EurovisionNim
mazda|cx 5	a/a5/2024_Mazda_CX-5_2.5_S_Select_in_Platinum_Quartz_Metallic,_front_right.jpg	CC BY-SA 3.0	Mr.choppers
mazda|cx 60	6/64/Mazda_CX-60_PHEV_Automesse_Ludwigsburg_2022_1X7A5890.jpg	CC BY-SA 4.0	Alexander Migl
mazda|cx 7	3/32/2006-2009_Mazda_CX-7_(ER)_Luxury_wagon_(2010-06-17)_01.jpg	Public domain	OSX
mazda|cx 80	0/05/Mazda_CX-80_PHEV_DSC_6066.jpg	CC BY-SA 4.0	Alexander-93
mazda|121	8/84/1988_Mazda_121_(DA)_Fun_Top_3-door_hatchback_(2012-01-15).jpg	Public domain	OSX
mazda|323	4/49/2003_Mazda_323_(BJ_II)_Protegé_Shades_sedan_(2015-08-07)_01.jpg	Public domain	OSX
mazda|626	a/a7/Mazda_626_front_20071204.jpg	CC BY-SA 3.0	Rudolf Stricker
mazda|rx 7	8/8c/1994_Mazda_RX-7_R2_in_Vintage_Red,_front_left_(Lime_Rock).jpg	CC BY-SA 3.0	Mr.choppers
mazda|rx 8	d/de/Mazda_RX-8.jpg	Public domain	IFCAR
mazda|mx 3	b/b1/1992_Mazda_MX-3_ABS_1.8_Front.jpg	CC BY-SA 4.0	Vauxford
mazda|premacy	1/1d/1999-2000_Mazda_Premacy.jpg	Public domain	TTTNIS
mazda|bt 50	6/68/2022_Mazda_BT-50_3.0d_Turbo_4x4_(Chile)_front_view.jpg	CC BY-SA 2.0	RL GNZLZ
mclaren|540c	8/87/2017_McLaren_570S,_blue,_front_left.jpg	CC BY-SA 3.0	Mr.choppers
mclaren|650s	a/a3/The_frontview_of_McLaren_650S_Coupé_(cropped-2).JPG	CC BY-SA 4.0	Tokumeigakarinoaoshima
mclaren|720s	2/23/2018_McLaren_720S_V8_S-A_4.0.jpg	CC BY-SA 4.0	Vauxford
mclaren|750s	e/e6/2024_McLaren_750S_5.jpg	CC BY-SA 4.0	Calreyn88
mclaren|artura	6/63/2021_McLaren_Artura_(1).jpg	CC BY-SA 4.0	Liam Walker
mclaren|gt	0/08/2022_McLaren_GT.jpg	CC BY-SA 4.0	MrWalkr
mclaren|senna	9/95/McLaren_Senna_IMG_3279.jpg	CC BY-SA 4.0	Alexander Migl
mclaren|p1	c/c8/McLaren_P1.jpg	CC BY 2.0	Axion23 (original) Tony Patt (cropped)
mclaren|w1	2/28/2024_McLaren_W1_SP25.jpg	CC BY-SA 4.0	MrWalkr
mclaren|f1	1/16/1996_McLaren_F1_Chassis_No_63_6.1_Front.jpg	CC BY-SA 4.0	Chelsea Jay
mercedes benz|classe a	f/f7/2018_Mercedes-Benz_A200_AMG_Line_Premium_Automatic_1.3_Front.jpg	CC BY-SA 4.0	Vauxford
mercedes benz|classe b	a/a9/Mercedes-Benz_W247_IMG_0398.jpg	CC BY-SA 4.0	Alexander Migl
mercedes benz|classe c	b/be/Mercedes-Benz_W206_IMG_6380.jpg	CC BY-SA 4.0	Alexander Migl
mercedes benz|classe e	f/fd/Mercedes-Benz_W214_1X7A1841.jpg	CC BY-SA 4.0	Alexander-93
mercedes benz|classe s	0/09/2026_Mercedes-Benz_V223_IMG_7632.jpg	CC BY-SA 4.0	Alexander Migl
mercedes benz|classe g	3/30/Mercedes-Benz_W463_G_350_BlueTEC_01_(cropped).jpg	CC BY 4.0	Julian Herzog (Website)
mercedes benz|classe r	1/1d/2010_Mercedes-Benz_R350L_Grand_Edition_CDi_Automatic_3.0_Front.jpg	CC BY-SA 4.0	Vauxford
mercedes benz|classe v	5/54/Mercedes-Benz_V_250_d_Exclusive_AMG_Line_Lang_(V_447)_–_Frontansicht,_29._Juni_2016,_Düsseldorf.jpg	CC BY-SA 3.0 de	© M 93
mercedes benz|classe x	3/35/2018_Mercedes-Benz_X250_Power_D_4MATIC_Automatic_2.3_Front.jpg	CC BY-SA 4.0	Vauxford
mercedes benz|classe t	e/ed/2013_Mercedes-Benz_Citan_109_CDi_BlueEFFICIENCY_1.5.jpg	CC BY-SA 4.0	Vauxford
mercedes benz|sprinter	a/a2/2019_Mercedes-Benz_Sprinter_314_CDi_2.1.jpg	CC BY-SA 4.0	Vauxford
mercedes benz|cla	7/71/Mercedes-Benz_C118_IMG_2673.jpg	CC BY-SA 4.0	Alexander Migl
mercedes benz|cls	4/45/Mercedes-AMG_CLS_53_1X7A6800.jpg	CC BY-SA 4.0	Alexander-93
mercedes benz|clk	c/c0/CLK_209_(Cabriolet).jpg	CC BY 2.0	arquestusa.com
mercedes benz|clc	0/02/Mercedes-Benz_W203_front_20171214.jpg	Attribution	Rudolf Stricker
mercedes benz|cle	f/f0/Mercedes-Benz_CLE_200_Coupé_AMG_Line_(C_236)_–_f_21012024.jpg	CC BY-SA 3.0 de	© M 93
mercedes benz|cl	4/4a/Black_MB_CL_65_AMG_(C216.1)_fl.jpg	CC BY-SA 3.0	Matti Blume
mercedes benz|slk	7/74/Mercedes-Benz_SLK_200_BlueEFFICIENCY_(R_172)_–_Frontansicht,_3._Juli_2011,_Essen.jpg	CC BY-SA 3.0 de	M 93
mercedes benz|sl	2/23/Mercedes-AMG_SL_43_IMG_8050.jpg	CC BY-SA 4.0	Alexander-93
mercedes benz|sls	2/2e/Mercedes-Benz_SLS_AMG_(C_197)_–_Frontansicht_geöffnet,_10._August_2011,_Düsseldorf.jpg	CC BY-SA 3.0 de	M 93
mercedes benz|slr mclaren	7/76/Mercedes-Benz_SLR_McLaren_(8615164079).jpg	CC BY-SA 2.0	Alexandre Prévot from Nancy, France
mercedes benz|amg gt	a/a9/Festival_automobile_international_2015_-_Mercedes_AMG_GT_-_003.jpg	CC BY-SA 4.0	Thesupermat
mercedes benz|gla	0/0a/Mercedes-Benz_GLA_250_e_AMG_Line_(H_247)_–_f_11042021_(exposure_adjusted).jpg	CC BY-SA 3.0 de	© M 93
mercedes benz|glb	7/75/2020_Mercedes-Benz_GLB_200_AMG_Line_Premium_2.0_Front.jpg	CC BY-SA 4.0	Vauxford
mercedes benz|glc	2/2c/Mercedes-Benz_X254_1X7A6343.jpg	CC BY-SA 4.0	Alexander Migl
mercedes benz|gle	8/8b/Mercedes-Benz_GLE_350_d_4MATIC_AMG_Line_(V_167)_–_f_18042021.jpg	CC BY-SA 3.0 de	© M 93
mercedes benz|glk	6/66/Mercedes-Benz_GLK_220_CDI_4MATIC_Sport-Paket_AMG_(X_204,_Facelift)_–_Frontansicht,_24._August_2014,_Düsseldorf.jpg	CC BY-SA 3.0 de	M 93
mercedes benz|gls	4/4a/Mercedes-Benz_X167_IMG_5259.jpg	CC BY-SA 4.0	Alexander Migl
mercedes benz|eqa	0/02/Mercedes-Benz_H243_IMG_5876.jpg	CC BY-SA 4.0	Alexander Migl
mercedes benz|eqb	7/74/Mercedes-Benz_X243_300_1X7A0422.jpg	CC BY-SA 4.0	Alexander Migl
mercedes benz|eqc	4/44/Mercedes-Benz_EQC_400_4MATIC_AMG_Line_(N_293)_–_f_02042021.jpg	CC BY-SA 3.0 de	© M 93
mercedes benz|eqe	c/cb/Mercedes-Benz_V295_350+_Classic-Days_2022_DSC_0018.jpg	CC BY-SA 4.0	Alexander Migl
mercedes benz|eqs	e/ef/Mercedes-Benz_V297_Classic-Days_2022_DSC_0016.jpg	CC BY-SA 4.0	Alexander Migl
mercedes benz|pagode	9/95/Mercedes-Benz_W113_280_SL_2014-09-07_12-45-34.jpg	CC BY-SA 3.0	Berthold Werner
mercedes benz|ponton	0/0c/Mercedes-Benz_180_B_1961.jpg	CC BY-SA 3.0	Lars-Göran Lindgren Sweden
mercedes benz|heckflosse	5/5a/Mercedes-Benz_220_SE_Coupé_(W111,_1965)_(52561587550).jpg	CC BY 2.0	Charles from Port Chester, New York
mg|zs	2/2c/2018_SAIC-MG_ZS,_front_8.11.18.jpg	CC BY-SA 4.0	Kevauto
mg|mg3	8/8a/MG_3_ZP22_1.5_Hybrid+_Moon_White.jpg	CC BY-SA 4.0	Ethan Llamas
mg|mg4	4/49/MG4_EV_DSC_7237.jpg	CC BY-SA 4.0	Alexander Migl
mg|mg5	9/9b/MG_5_EV_(EP22)_1X7A6207.jpg	CC BY-SA 4.0	Alexander Migl
mg|marvel r	6/62/Roewe_Marvel_X_IMG002_(cropped).jpg	CC BY-SA 4.0	Zotyefan
mg|cyberster	2/2f/MG_Cyberster_XPower_–_f1_01112026.jpg	CC BY-SA 3.0 de	© M 93
mg|mgf	a/a9/2002_MG_TF_160.jpg	CC BY-SA 4.0	Calreyn88
mg|mgb	e/e2/1967_MG_B_Roadster_1.jpg	CC BY-SA 4.0	Calreyn88
mg|midget	5/57/1963_M.G._Midget_(6322636050).jpg	CC BY-SA 2.0	Hugh Llewelyn
mg|mga	6/60/MG_A_1500_(1956)_-_15838588582.jpg	CC BY 2.0	SG2012
mini|mini	a/a8/2021_Mini_Hatch_(F56)_John_Cooper_Works_1X7A0150.jpg	CC BY-SA 4.0	Alexander Migl
mini|clubman	8/84/Mini_Clubman_(F54)_John_Cooper_Works_IMG_9715.jpg	CC BY-SA 4.0	Alexander-93
mini|countryman	b/bc/2018_Mini_Countryman_Cooper_S_2.0_Front.jpg	CC BY-SA 4.0	Vauxford
mini|paceman	3/3e/2015_Mini_Paceman_Cooper_D_Automatic_2.0_Front.jpg	CC BY-SA 4.0	Vauxford
mini|coupe	b/b7/2012_Mini_John_Cooper_Works_Coupe_--_11-26-2011_front.jpg	Public domain	IFCAR
mini|aceman	2/23/Mini_Aceman_DSC_7114.jpg	CC BY-SA 4.0	Alexander Migl
mini|mini classico	2/2f/Morris_Mini-Minor_1959_(621_AOK).jpg	CC BY-SA 2.5	DeFacto
mitsubishi|colt	a/ac/Mitsubishi_Colt_CZ3_1.1_ClearTec_Inform_(Z30,_Facelift)_–_Frontansicht,_7._Juni_2011,_Mettmann.jpg	CC BY-SA 3.0 de	M 93
mitsubishi|space star	6/62/Mitsubishi_Space_Star_(front).jpg	CC0	Guillaume Vachey from Chalon sur Saone, France
mitsubishi|asx	d/dd/Mitsubishi_ASX_(2019)_IMG_6615.jpg	CC BY-SA 4.0	Alexander Migl
mitsubishi|outlander	1/1a/2022_Mitsubishi_Outlander_SE_Launch_Edition_(United_States)_front_view_04.png	CC BY 3.0	Gold Pony
mitsubishi|eclipse cross	9/9f/2023_Mitsubishi_Eclipse_Cross_SEL_Touring,_front_left.jpg	CC BY-SA 4.0	MercurySable99
mitsubishi|lancer	2/20/2012_Mitsubishi_Lancer_SE_sedan_--_02-04-2012_2.jpg	Public domain	IFCAR
mitsubishi|carisma	3/3f/Mitsubishi_Carisma_front_20071205.jpg	CC BY-SA 3.0	Rudolf Stricker
mitsubishi|galant	c/c3/2009_Mitsubishi_Galant.jpg	Public domain	IFCAR
mitsubishi|pajero	3/36/Mitsubishi_V98_Pajero_Long_Body_Super_Exceed_3200_DI-D.JPG	CC BY-SA 3.0	DY5W-sport
mitsubishi|l200	2/27/Mitsubishi_Triton_LC_2.4_GLS_2WD_Blade_Silver_Metallic_(cropped).jpg	CC BY-SA 4.0	Ethan Llamas
mitsubishi|space wagon	5/54/1991-1994_Mitsubishi_Chariot.jpg	Public domain	TTTNIS
mitsubishi|3000 gt	8/83/Mitsubishi_3000GT_--_03-21-2012.JPG	Public domain	IFCAR
mitsubishi|eclipse	5/5f/Mitsubishi_Eclipse_--_09-08-2009.jpg	Public domain	IFCAR
mitsubishi|i miev	9/93/2010_Mitsubishi_i-MiEV_(GA_MY10)_hatchback_(2015-11-11)_01.jpg	Public domain	OSX
mitsubishi|canter	0/0f/Fuso_Canter_3C13,_8th_Generation.jpg	CC BY-SA 4.0	Juligarcibs
mitsubishi|grandis	8/80/2003-2005_Mitsubishi_Grandis_Elegance.jpg	CC0	TTTNIS
nissan|micra	0/0d/2015_Nissan_Micra_SR_in_Brilliant_Silver,_front_right,_2024-10-11.jpg	CC BY-SA 4.0	Elise240SX
nissan|qashqai	d/dc/2024_Nissan_Qashqai_e-Power_IMG_2187.jpg	CC BY-SA 4.0	Alexander-93
nissan|juke	0/07/Nissan_Juke_(F16)_IMG_4903.jpg	CC BY-SA 4.0	Alexander Migl
nissan|x trail	3/39/2023_Nissan_X-Trail_Ti_front.jpg	CC BY-SA 4.0	LuvsMG481
nissan|note	c/cb/2014-2016_Nissan_Note_X.jpg	CC0	TTTNIS
nissan|leaf	7/73/Nissan_Leaf_(ZE2)_autoMOBIL_Tübingen_2025_DSC_2752.jpg	CC BY-SA 4.0	Alexander Migl
nissan|ariya	b/b3/2022_Nissan_Ariya_Advance_2WD_in_White_Pearl,_front_left.jpg	CC BY-SA 4.0	Mr.choppers
nissan|pulsar	0/0f/2018_Nissan_Pulsar_Tekna_DIG-T_CVT_1.2_Front.jpg	CC BY-SA 4.0	Vauxford
nissan|almera	e/ea/2003_Nissan_Almera_S_1.5_(Front).jpg	CC BY-SA 4.0	DieselFordMondeo
nissan|primera	d/de/Nissan_Primera_front_20080102.jpg	CC BY-SA 3.0	Rudolf Stricker
nissan|sunny	c/c5/NISSAN_Sunny_B13.jpg	Public domain	TTTNIS
nissan|murano	f/ff/2024_Nissan_Murano_SL_(facelift),_front_11.29.24.jpg	CC BY-SA 4.0	Kevauto
nissan|pathfinder	7/79/2023_Nissan_Pathfinder_Platinum_4WD_in_Baja_Storm_Metallic,_front_left.jpg	CC BY-SA 3.0	Mr.choppers
nissan|patrol	9/9d/2016_Nissan_Patrol_(Y62)_Ti-L_wagon_(2018-09-17)_01.jpg	CC BY-SA 4.0	EurovisionNim
nissan|terrano	a/a6/1995-1999_Nissan_Terrano_R3m-R.jpg	Public domain	TTTNIS
nissan|navara	1/18/Nissan_Navara_D23_FL_2.5_VL_Calibre_4x2_Lunar_Metallic_Gray_diplomatic.jpg	CC BY-SA 4.0	Ethan Llamas
nissan|cube	2/27/Nissan_Cube_(Z12)_–_Frontansicht,_25._August_2013,_Düsseldorf.jpg	CC BY-SA 3.0 de	M 93
nissan|pixo	8/80/Nissan_Pixo_front_20100815.jpg	Attribution	M 93
nissan|350z	2/2c/2004_Nissan_350Z_3.5_Front.jpg	CC BY-SA 4.0	Vauxford
nissan|370z	a/a8/2012-2017_Nissan_Fairlady_Z.jpg	CC0	TTTNIS
nissan|gt r	e/ef/2009-2010_Nissan_GT-R_(R35)_coupe_01.jpg	Public domain	OSX
nissan|skyline	a/ac/Nissan_Skyline_R34_tuned.jpg	CC BY 2.0	Rutger van der Maar
nissan|200sx	f/f4/Nissan_200SX_S14a_Black_Stock.JPG	CC BY-SA 3.0	Moi-même (myself)
nissan|300zx	b/bd/1996_Nissan_300ZX_2-seater_t-top,_front_left,_06-15-2025.jpg	CC BY-SA 4.0	MercurySable99
nissan|townstar	d/d1/Nissan_Townstar_Automesse_Ludwigsburg_2022_1X7A5881.jpg	CC BY-SA 4.0	Alexander Migl
nissan|primastar	8/82/2022_Nissan_Primastar_Automesse_Ludwigsburg_2022_1X7A5926.jpg	CC BY-SA 4.0	Alexander Migl
nissan|nv400	0/08/Nissan_NV400_Kastenwagen_dCi_100_–_Frontansicht,_26._April_2014,_Düsseldorf.jpg	CC BY-SA 3.0 de	M 93
nissan|cabstar	d/d8/Nissan_Cabstar_waste_collector_-_Strasbourg.JPG	CC BY-SA 3.0	Kevin.B
opel|corsa	e/e9/Opel_Corsa-e_at_IAA_2019_IMG_0738.jpg	CC BY-SA 4.0	Alexander Migl
opel|astra	4/4c/Opel_Astra_1.2_Turbo_Ultimate_(L)_–_f_13122024.jpg	CC BY-SA 3.0 de	© M 93
opel|mokka	c/c2/Opel_Mokka-e_IMG_6111.jpg	CC BY-SA 4.0	Alexander Migl
opel|crossland	4/4e/Opel_Crossland_IMG_4132.jpg	CC BY-SA 4.0	Alexander Migl
opel|grandland	c/cf/Opel_Grandland_Hybrid4_Automesse_Ludwigsburg_2022_1X7A5911.jpg	CC BY-SA 4.0	Alexander Migl
opel|frontera	6/6e/Opel_Frontera_front_20080118.jpg	CC BY-SA 3.0	Rudolf Stricker
opel|insignia	e/ed/Opel_Insignia_Sports_Tourer_1.5_DIT_Innovation_(B)_–_Frontansicht,_12._Mai_2017,_Düsseldorf.jpg	CC BY-SA 3.0 de	© M 93
opel|vectra	1/13/Opel_Vectra_C_2.2_Direkt_front.JPG	CC BY-SA 3.0	M 93
opel|zafira	4/46/Opel_Zafira_Tourer_2.0_CDTI_Innovation_(C)_–_Frontansicht,_23._Mai_2013,_Heiligenhaus.jpg	CC BY-SA 3.0 de	M 93
opel|meriva	9/99/Opel_Meriva_B_front_20100723.jpg	Attribution	M 93
opel|adam	9/90/Opel_Adam_1.4_Slam_–_Frontansicht,_15._Januar_2014,_Düsseldorf.jpg	CC BY-SA 3.0 de	M 93
opel|karl	a/aa/2016_Vauxhall_Viva_SE_1.0.jpg	CC BY-SA 4.0	Vauxford
opel|agila	c/cf/Opel_Agila_B_front-2.jpg	CC BY-SA 3.0	M 93
opel|tigra	7/7c/Opel_Tigra_2_vl.jpg	CC BY-SA 3.0	Norbert Schnitzler
opel|calibra	b/b8/Opel_Calibra_front_20071007.jpg	CC BY-SA 3.0	Rudolf Stricker
opel|speedster	3/3d/Opel_Speedster_Turbo_2003.JPG	Public domain	Carsten Seehawer at de.wikipedia
opel|cascada	d/d4/Opel_Cascada_1.6_EDIT_Innovation_–_Frontansicht,_23._März_2014,_Düsseldorf.jpg	CC BY-SA 3.0 de	M 93
opel|antara	3/38/Opel_Antara_2.0_CDTI_front_20100516.jpg	Attribution	M 93
opel|ampera	f/f4/2011_Chevrolet_Volt_2_--_04-21-2010.jpg	Public domain	IFCAR
opel|signum	9/99/Opel_Signum_Facelift_20090717_front.JPG	Attribution	M 93
opel|omega	e/ee/Opel_Omega_front_20080118.jpg	CC BY-SA 3.0	Rudolf Stricker
opel|kadett	b/b3/Opel_Kadett_B_4-door_at_Schaffen-Diest_Fly-drive_2013.JPG	CC BY-SA 3.0	Charles01
opel|manta	1/11/Opel_Manta_A_at_Schaffen-Diest_in_2018.jpg	CC BY-SA 4.0	Charles01
opel|ascona	2/2e/Opel_Ascona_front_20071115.jpg	CC BY-SA 3.0	Rudolf Stricker
opel|gt	0/04/Opel_GT,_Bj._1973_am_16.07.2006.jpg	CC BY-SA 2.0 de	Lothar Spurzem (Spurzem at de.wikipedia)
opel|rekord	b/bd/Opel_Rekord_E2_front_20081218.jpg	Attribution	Rudolf Stricker
opel|commodore	2/27/MHV_Opel_Commodore_A_Coupé_01.jpg	Public domain	MartinHansV
opel|combo	7/78/2018_Opel_Combo_life_front_quarter_right_Ruesselsheim_LWEOS1809_(cropped).jpg	CC BY-SA 3.0	Lüko Willms
opel|vivaro	9/9f/Opel_Vivaro_Combi_Facelift_front.JPG	CC BY-SA 3.0	M 93
opel|movano	0/0d/Opel_Movano_A_des_Lokalsenders_Oldenburg_Eins.jpg	CC BY-SA 4.0	JoachimKohler-HB
opel|rocks e	9/92/Opel_Rocks-e_1X7A7069.jpg	CC BY-SA 4.0	Alexander-93
pagani|zonda	4/42/Pagani_Zonda_C12_'chassis_001'_Genf_2019_1Y7A5539.jpg	CC BY-SA 4.0	Alexander Migl
pagani|huayra	3/36/Pagani,_GIMS_2019,_Le_Grand-Saconnex_(GIMS0023).jpg	CC BY-SA 4.0	Matti Blume
pagani|utopia	1/18/Pagani_Utopia.jpg	CC BY-SA 4.0	MrWalkr
peugeot|107	5/5e/2007_Peugeot_107_Urban_1.0_Front.jpg	CC BY-SA 4.0	Vauxford
peugeot|108	2/2f/2017_Peugeot_108_in_Aardenburg,_front_right.jpg	CC BY-SA 4.0	Charles01
peugeot|106	a/af/2001_Peugeot_106_XN_Zest_2_1.1_Front.jpg	CC BY-SA 4.0	Vauxford
peugeot|205	5/55/Peugeot_205_front_20080121.jpg	CC BY-SA 3.0	Rudolf Stricker
peugeot|206	2/21/2002_Peugeot_206_LX_1.4_Front.jpg	CC BY-SA 4.0	Vauxford
peugeot|207	0/0d/Peugeot_207_75_Forever_(Facelift)_–_Frontansicht,_5._Mai_2012,_Ratingen_(cropped).jpg	CC BY-SA 3.0 de	M 93
peugeot|208	c/c6/Peugeot_208_PureTech_130_EAT8_Allure_GT-Line_(II)_–_f_17102021.jpg	CC BY-SA 3.0 de	© M 93
peugeot|306	1/17/Peugeot_306_016_(cropped).JPG	CC BY-SA 3.0	The original uploader was Maisflocke at German Wikipedia.
peugeot|307	d/d8/2002_Peugeot_307_Rapier_16V_1.6_Front.jpg	CC BY-SA 4.0	Vauxford
peugeot|308	9/9e/2022_-_Peugeot_308_III_(C)_-_121.jpg	CC BY-SA 4.0	A.BourgeoisP
peugeot|309	7/7e/1988_Peugeot_309_XL_(6858743438)_(cropped).jpg	CC BY 2.0	Riley from Christchurch, New Zealand
peugeot|405	1/1d/Peugeot_405_SRI_1992_(cropped).jpg	CC BY-SA 4.0	Nrike darklighter
peugeot|406	e/e0/Peugeot_406_front_20080730.jpg	Attribution	Rudolf Stricker
peugeot|407	c/cf/2008_Peugeot_407_Sport_HDi_2.0_Front.jpg	CC BY-SA 4.0	Vauxford
peugeot|408	c/cf/Peugeot_408_II_facelift_01_China_2019-04-03.jpg	CC BY-SA 4.0	Navigator84
peugeot|508	0/01/2019_Peugeot_508_GT-Line_BlueHDi_1.5_(130_PS)_Front.jpg	CC BY-SA 4.0	Vauxford
peugeot|605	8/8c/1994_Peugeot_605_SLi_2.0_Front.jpg	CC BY-SA 4.0	Vauxford
peugeot|607	9/90/2008_Peugeot_607_front.JPG	Public domain	Corvettec6r
peugeot|1007	0/06/Peugeot_1007_–_Frontansicht,_31._März_2012,_Hilden.jpg	CC BY-SA 3.0 de	M 93
peugeot|2008	f/f7/2023_Peugeot_2008_in_Vertigo_Blue,_front_left,_06-08-2025.jpg	CC0	Cutlass
peugeot|3008	2/2e/Peugeot_e-3008_Automesse_Ludwigsburg_2024_IMG_1360.jpg	CC BY-SA 4.0	Alexander-93
peugeot|4007	0/0e/Peugeot_4007_HDi_FAP_155_Platinum_–_Frontansicht,_15._Juni_2011,_Wülfrath.jpg	CC BY-SA 3.0 de	M 93
peugeot|4008	6/6c/Peugeot_4008_HDi_FAP_150_Stop_&_Start_Allure_–_Frontansicht,_8._Juli_2012,_Düsseldorf.jpg	CC BY-SA 3.0 de	M 93
peugeot|5008	e/e3/Peugeot_5008_C_DSC_2949.jpg	CC BY-SA 4.0	Alexander Migl
peugeot|806	1/17/Peugeot_806,_Denpasar_-_6_Maret_2018_-_depan.jpg	CC BY-SA 4.0	Sabung.hamster aka Everyone Sinks Starco
peugeot|807	c/c8/Peugeot_807_HDi_FAP_135_Family_(Facelift)_–_Frontansicht,_17._März_2012,_Düsseldorf.jpg	CC BY-SA 3.0 de	M 93
peugeot|rcz	8/8c/Peugeot_RCZ_(Facelift)_–_Frontansicht,_7._Dezember_2014,_Ratingen.jpg	CC BY-SA 3.0 de	M 93
peugeot|partner	4/42/Peugeot_e-Partner_Auto_Zuerich_2023_1X7A1427.jpg	CC BY-SA 4.0	Alexander-93
peugeot|bipper	c/c2/Peugeot_Bipper_in_Krakow.jpg	CC BY-SA 4.0	Lukas 3z
peugeot|expert	a/a0/Peugeot_e-Expert_Leonberg_2022_1X7A0469.jpg	CC BY-SA 4.0	Alexander Migl
peugeot|boxer	7/71/Peugeot_Boxer_(2024)_IMG_3749.jpg	CC BY-SA 4.0	Alexander Migl
peugeot|ion	7/74/Peugeot_iOn_–_Frontansicht,_17._Juli_2011,_Düsseldorf.jpg	CC BY-SA 3.0 de	M 93
peugeot|104	0/0f/Peugeot_104S_1979.jpg	CC BY-SA 3.0	unknown, affiliated with Garage de l'Est, digitally modified
peugeot|203	2/23/1950_Peugeot_203_-_fvr-1_(4637117617).jpg	CC BY 2.0	Rex Gray from Southern California
peugeot|204	a/aa/Peugeot_204_front_20120630.jpg	Attribution	Rudolf Stricker
peugeot|304	4/45/Peugeot_304_S_1974.jpg	CC BY-SA 3.0	unknown, affiliated with Garage de l'Est, digitally modified
peugeot|404	2/25/1969_Peugeot_404_sedan_(28295240103).jpg	CC BY 2.0	Jeremy from Sydney, Australia
peugeot|504	0/0a/1978_Peugeot_504_Ti_Automatic_2.0_Front.jpg	CC BY-SA 4.0	Vauxford
peugeot|505	a/aa/Peugeot_505_SR_Automatique_(1979),_Dutch_licence_registration_71-ZL-PS_pic2.JPG	CC0	AlfvanBeem
polestar|polestar 2	c/ca/Polestar_2_–_f_02042021.jpg	CC BY-SA 3.0 de	© M 93
polestar|polestar 3	1/14/Polestar_3_Auto_Zuerich_2023_1X7A1307.jpg	CC BY-SA 4.0	Alexander-93
polestar|polestar 4	1/1e/Polestar_4_DSC_8232_(cropped_2).jpg	CC BY-SA 4.0	Alexander Migl
polestar|polestar 1	8/88/2021_Polestar_1_in_Magnesium,_front_left.jpg	CC BY-SA 3.0	Mr.choppers
porsche|911	a/a2/Porsche_911_No_1000000,_70_Years_Porsche_Sports_Car,_Berlin_(1X7A3888).jpg	CC BY-SA 4.0	Matti Blume
porsche|cayman	3/38/Porsche_Cayman_981_GTS_Front.JPG	CC BY 3.0	KarleHorn
porsche|boxster	e/ea/2015_Porsche_Boxster_Spyder_2.jpg	CC BY-SA 4.0	Calreyn88
porsche|cayenne	f/fb/Porsche_Cayenne_(III,_Facelift)_–_f_01012025.jpg	CC BY-SA 3.0 de	© M 93
porsche|macan	3/3a/Porsche_Macan_4_IMG_2153.jpg	CC BY-SA 4.0	Alexander-93
porsche|panamera	0/00/Porsche_972_Turbo_E-Hybrid_IMG_0445.jpg	CC BY-SA 4.0	Alexander-93
porsche|taycan	d/dc/2020_Porsche_Taycan_4S_79kWh_Front.jpg	CC BY-SA 4.0	Vauxford
porsche|944	0/04/1989_Porsche_944_Turbo,_front_left,_07-05-2024.jpg	CC BY-SA 4.0	MercurySable99
porsche|924	0/03/Porsche_924_in_the_Porsche-Museum_(2009)_1X7A0347.jpg	CC BY-SA 4.0	Alexander Migl
porsche|928	a/ae/1991_Porsche_928_S4_LC24.jpg	CC BY-SA 4.0	MrWalkr
porsche|968	5/58/1992_Porsche_968_Cabriolet_in_Mint_Green,_front_left.jpg	CC BY-SA 3.0	Mr.choppers
porsche|914	9/97/Porsche_914_(1970)_-_9579225634.jpg	CC BY 2.0	SG2012
porsche|356	0/07/2007-07-08_Porsche_356_C_(01_kl_ret).jpg	CC BY-SA 2.0 de	
porsche|959	b/b2/Porsche_959_–_Frontansicht_(2),_21._März_2013,_Düsseldorf.jpg	CC BY-SA 3.0 de	M 93
porsche|carrera gt	6/65/Porsche_Carrera_GT_-_Goodwood_Breakfast_Club_(July_2008).jpg	CC BY 2.0	Brian Snelson from Hockley, Essex, England
porsche|918	1/1a/2015_Porsche_918_Spyder_Platinum_Silver_Metallic_SCD_24.jpg	CC BY-SA 4.0	MrWalkr
renault|clio	3/3b/Renault_Clio_(V,_Facelift)_–_f_02092025.jpg	CC BY-SA 3.0 de	© M 93
renault|captur	0/03/2024_Renault_Captur_II_Automesse_Ludwigsburg_2024_IMG_1506.jpg	CC BY-SA 4.0	Alexander-93
renault|megane	9/9c/2017_Renault_Megane_Dynamique_S_NAV_DC_1.5_Front.jpg	CC BY-SA 4.0	Vauxford
renault|megane e tech	4/42/Renault_Mégane_E-Tech_IMG_4064.jpg	CC BY-SA 4.0	Alexander-93
renault|scenic	2/2e/2019_Renault_Grand_Scenic_Iconic_TCE_1.3.jpg	CC BY-SA 4.0	Vauxford
renault|twingo	1/1b/Renault_Twingo_Dynamique_(III)_–_Frontansicht,_24._Oktober_2015,_Münster.jpg	CC BY-SA 3.0 de	M 93
renault|zoe	8/83/Renault_Zoe_R110_Z.E._50_Experience_(Facelift)_–_f_22112020.jpg	CC BY-SA 3.0 de	© M 93
renault|kadjar	a/a3/2016_Renault_Kadjar_Dynamique_NAV_DCi_1.5_Front.jpg	CC BY-SA 4.0	Vauxford
renault|austral	1/12/Renault_Austral_1X7A6753.jpg	CC BY-SA 4.0	Alexander-93
renault|arkana	8/85/Renault_Arkana_(CMF-B)_Facelift_IMG_9961.jpg	CC BY-SA 4.0	Alexander-93
renault|symbioz	2/20/Renault_Symbioz_IMG_0676.jpg	CC BY-SA 4.0	Alexander-93
renault|rafale	b/b9/Renault_Rafale_E-Tech_Plug-in_Hybrid_300_4x4_Atelier_Alpine_–_f_30032025.jpg	CC BY-SA 3.0 de	© M 93
renault|espace	2/2c/2015-present_Renault_Espace_Front.jpg	CC BY-SA 4.0	Vauxford
renault|laguna	8/87/2010_Renaut_Laguna_TomTom_Edition_DCi_2.0_Front.jpg	CC BY-SA 4.0	Vauxford
renault|talisman	c/ce/Renault_Talisman_bei_Albert_Heijn_Kerkrade_03.jpg	CC BY-SA 4.0	Charles01
renault|fluence	e/ee/Renault_Fluence_front_20100918.jpg	Attribution	M 93
renault|koleos	f/f0/2018_Renault_Koleos_Initiale_Paris_DCi_4X4_2.0_Front.jpg	CC BY-SA 4.0	Vauxford
renault|modus	3/3a/Renault_Modus_1.5_dCi_–_f_26082025.jpg	CC BY-SA 3.0 de	© M 93
renault|wind	5/5d/Renault_Wind_Dynamique_TCe_100_front_20100918.jpg	Attribution	M 93
renault|avantime	0/04/2002_Renault_Avantime_Privilege_3.0_Front.jpg	CC BY-SA 4.0	Vauxford
renault|vel satis	7/7a/2002_Renault_Vel_Satis_Privilege_DCi_2.2_Front.jpg	CC BY-SA 4.0	Vauxford
renault|safrane	1/16/Renault_Safrane_a_Wissembourg.JPG	CC BY-SA 3.0	Charles01
renault|twizy	6/63/Eng_Renault_Twizy_ZE.jpg	CC BY-SA 3.0 lu	Jwh
renault|kangoo	3/3b/2024_Renault_Kangoo_in_Mineral_White,_front_left,_06-12-2025.jpg	CC0	Cutlass
renault|trafic	6/68/2024_Renault_Trafic_LWB_Premium_front.jpg	CC BY-SA 4.0	LuvsMG481
renault|master	2/20/2025_Renault_Master_in_Urban_Grey,_front_right,_06-12-2025.jpg	CC0	Cutlass
renault|renault 4	f/fa/1984_Renault_4_GTL,_front_left_(Germany).jpg	CC BY-SA 3.0	Mr.choppers
renault|renault 5	3/3e/1990_Renault_5_1.4_Auto_(9743019740).jpg	CC BY 2.0	Charlie from United Kingdom
renault|renault 6	c/cc/Renault_6_front_20080918.jpg	Attribution	Rudolf Stricker
renault|renault 8	e/eb/Renault_8_(1971)_-_8904859857.jpg	CC BY 2.0	SG2012
renault|renault 9	c/c9/R9_phase_1_bis_Broadway.jpg	CC BY-SA 4.0	DarkPrinz
renault|renault 12	c/c7/R12TL.JPG	Public domain	Snoopy1974
renault|renault 16	7/74/1972_Renault_16_TL_1.6_Front.jpg	CC BY-SA 4.0	Vauxford
renault|renault 19	1/15/Renault_19_(40204793531).jpg	CC0	Guillaume Vachey from Chalon sur Saone, France
renault|renault 21	e/ee/Renault_21_front_20080612.jpg	Attribution	Rudolf Stricker
renault|renault 25	5/5e/1985_Renault_25_GTX_(9306986941)_(cropped).jpg	CC BY 2.0	Niels de Wit from Lunteren, The Netherlands
renault|4cv	c/c3/Renault_4CV_BW_1.JPG	CC BY-SA 3.0	Berthold Werner
renault|dauphine	6/69/Renault_Dauphine_7.jpg	CC BY 4.0	Calreyn88
renault|fuego	1/1c/Renault_Fuego_front_20080123.jpg	CC BY-SA 3.0	Rudolf Stricker
rolls royce|ghost	9/97/2022_Rolls-Royce_Ghost_Black_Badge_in_Arctic_White,_front_left.jpg	CC BY-SA 3.0	Mr.choppers
rolls royce|phantom	1/1c/2019_Rolls-Royce_Phantom_V12_Automatic_6.75.jpg	CC BY-SA 4.0	Vauxford
rolls royce|wraith	e/e2/2016_Rolls-Royce_Wraith_Black_Badge.jpg	CC BY-SA 4.0	Calreyn88
rolls royce|dawn	3/32/2019_Rolls-Royce_Dawn_V12_Automatic_6.6.jpg	CC BY-SA 4.0	Vauxford
rolls royce|cullinan	0/0d/2019_Rolls-Royce_Cullinan_V12_Automatic_6.75_Front.jpg	CC BY-SA 4.0	Vauxford
rolls royce|spectre	f/f2/2024_Rolls-Royce_Spectre_in_Midnight_Sapphire_over_Silver,_front_left.jpg	CC BY-SA 3.0	Mr.choppers
rolls royce|silver shadow	e/ef/Rolls_Royce_Silver_Shadow_(1971).jpg	CC BY 2.0	SG2012
rover|25	2/21/2005_Rover_25_GLi_1.4.jpg	CC BY-SA 4.0	Vauxford
rover|45	3/33/1993_Rover_414SLi_16V_(9720956404).jpg	CC BY 2.0	Charlie from United Kingdom
rover|75	1/13/Rover_75.jpg	CC BY-SA 3.0	Samuli Silvennoinen
rover|100	6/6a/1995_Rover_100_Kensington.jpg	CC BY-SA 4.0	Calreyn88
rover|600	4/48/1999_Rover_618i_S_1.8_Front.jpg	CC BY-SA 4.0	Vauxford
rover|800	f/f3/1991_Rover_820i_Saloon_(19182952221)_(cropped).jpg	CC BY 2.0	Kieran White from Manchester, England
rover|p6	b/b4/Rover_2000_(P6)_IMG_3691.jpg	CC BY-SA 4.0	Alexander-93
saab|9 3	3/34/08-09_Saab_9-3_sedan_.jpg	Public domain	IFCAR
saab|9 5	9/90/Saab_9-5_3.0T_Griffin_2003_(13522331175)_(cropped).jpg	CC BY-SA 2.0	order_242 from Chile
saab|9000	1/1d/1995_Saab_9000_Aero_in_Imola_Red,_front_left_(Lime_Rock).jpg	CC BY-SA 3.0	Mr.choppers
saab|99	b/bc/1969-SAAB99.jpg	CC BY-SA 3.0	Liftarn
saab|96	a/a8/1972_Saab_96_V4_1.5.jpg	CC BY-SA 4.0	Vauxford
seat|ibiza	0/03/2026_SEAT_Ibiza_FR_6F_Auto_Zuerich_2025_DSC_3262.jpg	CC BY-SA 4.0	Alexander Migl
seat|leon	2/24/2020_SEAT_Leon_FR_TSi_Evo_1.5_Front.jpg	CC BY-SA 4.0	Vauxford
seat|arona	c/c8/2018_SEAT_Arona_SE_Technology_TSi_1.0_Front_(1).jpg	CC BY-SA 4.0	Vauxford
seat|ateca	b/bc/2017_SEAT_Ateca_Xcellence_1.4_Front.jpg	CC BY-SA 4.0	Vauxford
seat|tarraco	9/95/2019_SEAT_Tarraco_SE_Tech_TDi_4Drive_SA_2.0_Front.jpg	CC BY-SA 4.0	Vauxford
seat|altea	8/86/2007_SEAT_Altea_Reference_TDi_1.9_Front.jpg	CC BY-SA 4.0	Vauxford
seat|toledo	f/f6/2014_Seat_Toledo_1.6_TDI_front_view.jpg	CC BY 2.0	Dennis Elzinga
seat|exeo	6/67/2011_SEAT_Exeo_Sport_Tech_CR_TDi_168_2.0_Front.jpg	CC BY-SA 4.0	Vauxford
seat|mii	9/99/SEAT_Mii_Electric_1X7A6117.jpg	CC BY-SA 4.0	Alexander Migl
seat|arosa	f/fa/2002_SEAT_Arosa_1.0_Front.jpg	CC BY-SA 4.0	Vauxford
seat|cordoba	0/02/2003_SEAT_Cordoba_S_1.4_Front_(1).jpg	CC BY-SA 4.0	Vauxford
seat|alhambra	b/b9/Seat_Alhambra_Style_(II,_Facelift)_–_f_20052021.jpg	CC BY-SA 3.0 de	© M 93
seat|marbella	f/f4/Seat_Marbella_front_20071012.jpg	CC BY-SA 3.0	Rudolf Stricker
seat|inca	f/fb/2002_SEAT_Inca_SDi_1.9_Front.jpg	CC BY-SA 4.0	Vauxford
seat|ronda	3/31/Seat_Ronda_Front.jpg	CC BY-SA 3.0	Pandalia
seat|malaga	9/92/SEATMalagafront.jpg	CC BY-SA 3.0	No machine-readable author provided. Randroide~commonswiki a
seat|600	1/1a/Seat_600,_Techno-Classica_2018,_Essen_(IMG_9761).jpg	CC BY-SA 4.0	Matti Blume
seat|127	3/3e/1977_Seat_127_LS(6008535963).jpg	CC BY 2.0	Spanish Coches
skoda|fabia	9/94/Škoda_Fabia_IV_1X7A7110_(cropped).jpg	CC BY-SA 4.0	Alexander-93
skoda|octavia	e/ea/Skoda_Octavia_IV_liftback_(cropped).jpg	CC BY-SA 4.0	Mike-fiesta
skoda|superb	8/80/Skoda_Superb_L&K_(IV)_–_f_12042026.jpg	CC BY-SA 3.0 de	© M 93
skoda|scala	f/f5/Skoda_Scala_IMG_3560.jpg	CC BY-SA 4.0	Alexander Migl
skoda|rapid	3/30/Skoda_Rapid_Spaceback_1.2_TSI_Style_Plus_–_Frontansicht,_15._März_2014,_Düsseldorf.jpg	CC BY-SA 3.0 de	M 93
skoda|citigo	a/ad/Skoda_Citigo_1.0_Ambition_–_Frontansicht,_17._März_2012,_Düsseldorf.jpg	CC BY-SA 3.0 de	M 93
skoda|kamiq	e/e6/Skoda_Kamiq_(2019)_Monte_Carlo_1X7A6165.jpg	CC BY-SA 4.0	Alexander Migl
skoda|karoq	f/f2/Skoda_Karoq_–_f_18042025.jpg	CC BY-SA 3.0 de	© M 93
skoda|kodiaq	6/67/Škoda_Kodiaq_II_IMG_9825.jpg	CC BY-SA 4.0	Alexander-93
skoda|enyaq	7/74/Škoda_Enyaq_IMG_1190.jpg	CC BY-SA 4.0	Alexander-93
skoda|elroq	9/96/Škoda_Elroq_DSC_9260.jpg	CC BY-SA 4.0	Alexander Migl
skoda|yeti	8/82/2011_Skoda_Yeti_S_TSi_1.2_Front.jpg	CC BY-SA 4.0	Vauxford
skoda|roomster	c/cb/Skoda_Roomster_front_20091212.jpg	Attribution	M 93
skoda|felicia	2/2f/Skoda_Felicia_outside_Robinson.JPG	CC BY-SA 3.0	Charles01
skoda|favorit	e/e4/Favorit_1994_corp.jpg	CC BY-SA 4.0	Kankolka
smart|fortwo	1/1b/2016_Smart_Fortwo_Passion_Automatic_1.0_Front.jpg	CC BY-SA 4.0	Vauxford
smart|forfour	5/53/2015_Smart_Forfour_Prime_Premium_T_900cc.jpg	CC BY-SA 4.0	Vauxford
smart|roadster	d/d5/2004_Smart_Roadster_Speedsilver_Automatic_700cc_Front.jpg	CC BY-SA 4.0	Vauxford
smart|1	d/d3/Smart_Hashtag_1_IMG_7328.jpg	CC BY-SA 4.0	Alexander-93
smart|3	0/04/Smart_3_004.jpg	CC BY-SA 4.0	JustAnotherCarDesigner
smart|5	3/3e/Smart_5_001.jpg	CC0	JustAnotherCarDesigner
smart|crossblade	0/0f/Smart_Crossblade_DSC_0686.jpg	CC BY-SA 4.0	Alexander-93
ssangyong|tivoli	6/67/SsangYong_Tivoli_Grand_Automesse_Ludwigsburg_2022_1X7A5915.jpg	CC BY-SA 4.0	Alexander Migl
ssangyong|korando	0/0f/Ssangyong_Korando_(4th_generation)_IMG_3084.jpg	CC BY-SA 4.0	Alexander Migl
ssangyong|rexton	a/a2/SsangYong_Rexton_Y450_front.jpg	CC BY-SA 4.0	SmartTalk
ssangyong|kyron	1/15/SsangYong_Kyron_Facelift.JPG	CC BY-SA 3.0	Thomas doerfer
ssangyong|rodius	2/23/SsangYong_Rodius_XDi_(53188811619).jpg	CC BY 2.0	Rutger van der Maar
ssangyong|musso	4/44/Ssangyong_Musso_II_Genf_2018.jpg	CC BY-SA 4.0	Alexander Migl
ssangyong|actyon	2/2d/2007_SsangYong_Actyon_(C100)_A230_wagon_(2015-07-03)_01.jpg	Public domain	OSX
subaru|impreza	c/c8/2024_Subaru_Impreza_Base,_front_right,_03-02-2024.jpg	CC BY-SA 4.0	MercurySable99
subaru|forester	4/48/Subaru_Forester_(SL)_e-BOXER_DSC_8811.jpg	CC BY-SA 4.0	Alexander Migl
subaru|outback	f/f6/2026_Subaru_Outback_Wilderness,_front_left,_05-24-2026.jpg	CC BY-SA 4.0	MercurySable99
subaru|legacy	7/77/2020_Subaru_Legacy,_front_10.1.20.jpg	CC BY-SA 4.0	Kevauto
subaru|xv	6/61/Subaru_Crosstrek_2.0ie_Active_(III)_–_f_31052025.jpg	CC BY-SA 3.0 de	© M 93
subaru|justy	2/2c/Subaru_Justy_1.2_GL_1991_(34912975052).jpg	CC BY-SA 2.0	RL GNZLZ from Chile
subaru|levorg	f/fd/2014-2017_Subaru_Levorg_GT-S_EyeSight.jpg	CC0	TTTNIS
subaru|brz	e/e5/Subaru_BRZ_(ZD8)_IMG_0771.jpg	CC BY-SA 4.0	Alexander-93
subaru|svx	d/dc/Subaru_SVX_in_parkland_in_the_British_West_Midlands_first_registered_February_1997_3317cc.JPG	CC BY-SA 3.0	Charles01
subaru|solterra	8/83/Subaru_Solterra_1X7A2482.jpg	CC BY-SA 4.0	Alexander-93
suzuki|swift	3/3d/Suzuki_Swift_(2024)_hybrid_DSC_6076.jpg	CC BY-SA 4.0	Alexander-93
suzuki|ignis	3/3d/2018_Suzuki_Ignis_SZ5_SHVS_Allgrip_1.2_Front.jpg	CC BY-SA 4.0	Vauxford
suzuki|baleno	5/59/Suzuki_Baleno_front_20071004.jpg	CC BY-SA 3.0	Rudolf Stricker
suzuki|vitara	9/9b/2018_Suzuki_Vitara_(LY)_S_Turbo_wagon_(2018-11-02)_01.jpg	CC BY-SA 4.0	EurovisionNim
suzuki|s cross	d/d6/Suzuki_S-Cross_(third_generation).jpg	CC BY-SA 4.0	ROCostiTheBunnyCZ
suzuki|sx4	2/2a/Suzuki_SX4_(3rd_generation)_1X7A6968.jpg	CC BY-SA 4.0	Alexander-93
suzuki|jimny	1/13/2019_Suzuki_Jimny_SZ5_4X4_Automatic_1.5.jpg	CC BY-SA 4.0	Vauxford
suzuki|samurai	7/7a/1989_Suzuki_Samurai_QJX.jpg	CC BY-SA 4.0	Calreyn88
suzuki|alto	5/55/1994-1997_Suzuki_Alto.jpg	Public domain	TTTNIS
suzuki|celerio	5/5c/2021_Maruti_Suzuki_Celerio_ZXi_(India)_front_view_01.png	CC BY 3.0	Exhibit Magazine
suzuki|splash	8/8d/2010_Suzuki_Splash_GLS_1.0_Front.jpg	CC BY-SA 4.0	Vauxford
suzuki|liana	5/52/02-04_Suzuki_Aerio_sedan.jpg	Public domain	IFCAR
suzuki|wagon r	3/35/1996_Suzuki_Wagon_R_RX_in_Radiant_Red_Mica,_front_left.jpg	CC BY-SA 3.0	Mr.choppers
suzuki|swace	f/f1/2018_Toyota_Corolla_(MZEA12R)_Ascent_Sport_hatchback_(2018-11-02)_01.jpg	CC BY-SA 4.0	EurovisionNim
suzuki|across	8/89/Suzuki_Across_(XA50)_Auto_Zuerich_2021_IMG_0436.jpg	CC BY-SA 4.0	Alexander Migl
suzuki|cappuccino	2/27/Suzuki_Cappuccino_front_20090514.jpg	Attribution	Rudolf Stricker
tesla|model 3	a/ab/Tesla_Model_3_(2023)_Autofrühling_Ulm_IMG_9282.jpg	CC BY-SA 4.0	Alexander-93
tesla|model y	e/e7/Tesla_Model_Y_Premium_(Facelift)_–_f_05052026.jpg	CC BY-SA 3.0 de	© M 93
tesla|model s	9/9e/Tesla_Model_S_(Facelift_ab_04-2016)_(cropped).jpg	CC BY-SA 4.0	Peteratkins
tesla|model x	9/92/2017_Tesla_Model_X_100D_Front.jpg	CC BY-SA 4.0	Vauxford
tesla|roadster	a/a1/Tesla_Roadster_-_Flickr_-_The_Car_Spy.jpg	CC BY 2.0	The Car Spy
tesla|cybertruck	9/95/2024_Tesla_Cybertruck_Foundation_Series,_front_left_(Greenwich).jpg	CC BY-SA 3.0	Mr.choppers
toyota|yaris	3/3e/2020_Toyota_Yaris_Design_HEV_CVT_1.5_Front.jpg	CC BY-SA 4.0	Vauxford
toyota|yaris cross	f/f4/Toyota_Yaris_Cross_Hybrid_(XP210)_1X7A1846.jpg	CC BY-SA 4.0	Alexander-93
toyota|corolla	f/fe/Toyota_Corolla_Hybrid_(E210)_IMG_4338.jpg	CC BY-SA 4.0	Alexander Migl
toyota|corolla cross	4/43/2023_Toyota_Corolla_Cross_XLE_4WD_in_Wind_Chill_Pearl,_front_left.jpg	CC BY-SA 3.0	Mr.choppers
toyota|auris	8/8e/Toyota_Auris_2.0_D-4D_Executive_(II)_–_Frontansicht,_1._Juni_2013,_Düsseldorf.jpg	CC BY-SA 3.0 de	M 93
toyota|aygo	d/da/Toyota_Aygo_(cropped).jpg	CC BY-SA 4.0	JoachimKohler-HB
toyota|aygo x	5/50/2022_Toyota_Aygo_X_Edge_1.0_VVT-i_(Front).jpg	CC BY-SA 4.0	DieselFordMondeo
toyota|c hr	a/a8/Toyota_C-HR_Hybrid_(AX20)_DSC_7239.jpg	CC BY-SA 4.0	Alexander Migl
toyota|rav4	2/2d/2024_Toyota_RAV4_Prime_XSE_Premium_in_Silver_Sky_with_Midnight_Black_roof,_front_left.jpg	CC BY-SA 4.0	Mr.choppers
toyota|avensis	3/3d/2011_Toyota_Avensis_in_Aspen_Grey,_front_left,_06-06-2025.jpg	CC0	Cutlass
toyota|prius	a/a8/2015-2018_Toyota_Prius_S.jpg	CC0	TTTNIS
toyota|prius plus	0/02/2012_Toyota_Prius_v_--_03-21-2012.JPG	Public domain	IFCAR
toyota|camry	a/ac/2018_Toyota_Camry_(ASV70R)_Ascent_sedan_(2018-08-27)_01.jpg	CC BY-SA 4.0	EurovisionNim
toyota|mirai	6/6e/Toyota_Mirai_(JPD20)_IMG_5303.jpg	CC BY-SA 4.0	Alexander Migl
toyota|bz4x	e/ea/Toyota_bZ4X_Automesse_Ludwigsburg_2022_1X7A5895.jpg	CC BY-SA 4.0	Alexander Migl
toyota|highlander	4/4b/Toyota_Highlander_Hybrid_(XU70)_1X7A6356.jpg	CC BY-SA 4.0	Alexander Migl
toyota|land cruiser	6/6d/2021_Toyota_Land_Cruiser_300_3.4_ZX_(Colombia)_front_view_04.png	CC BY 3.0	Autosdeprimera
toyota|hilux	1/1b/2016_Toyota_HiLux_Invincible_D-4D_4WD_2.4_Front.jpg	CC BY-SA 4.0	Vauxford
toyota|verso	1/1e/Toyota_Verso_20090614_front.JPG	Attribution	M 93
toyota|urban cruiser	1/1b/Toyota_UrbanCruiser.jpg	CC BY 2.0	Mark van Seeters from Netherlands
toyota|iq	f/f4/2010_Toyota_iQ2_VVT-i_1.0_Front.jpg	CC BY-SA 4.0	Vauxford
toyota|starlet	3/3f/Toyota_Starlet_P90_front_20090209.jpg	Attribution	Rudolf Stricker
toyota|carina	5/5f/Toyota_Carina_1.8_Si_(AT211)_in_Silver_Metallic,_front_right.jpg	CC BY-SA 4.0	Mr.choppers
toyota|celica	f/f8/2003_Toyota_Celica_VVTi_1.8.jpg	CC BY-SA 4.0	Vauxford
toyota|mr2	7/7e/1993ToyotaMR2Hardtop.jpg	CC BY-SA 4.0	GreenGhost74
toyota|supra	e/e5/2020_Toyota_GR_Supra_(United_States).png	CC BY 3.0	Gold Pony
toyota|gt86	a/a6/2017_Toyota_GT86_PRO_D-4S_2.0_(1).jpg	CC BY-SA 4.0	Vauxford
toyota|paseo	1/1a/Toyota_Paseo_--_09-07-2009.jpg	Public domain	IFCAR
toyota|previa	5/59/TOYOTA_PREVIA_(XR30,XR40)_China_(6).jpg	CC BY-SA 4.0	Dinkun Chen
toyota|dyna	0/07/2019_Hakone_Ekiden_Photographer_Truck_DYNA.jpg	CC BY-SA 4.0	Comyu
toyota|hiace	8/80/2020_Toyota_HiAce_(front).jpg	CC BY 4.0	User3204
toyota|proace	f/f1/2018_Toyota_Proace_Comfort_1.6_Front.jpg	CC BY-SA 4.0	Vauxford
toyota|proace city	6/67/Toyota_ProAce_City_Electric_1X7A0257.jpg	CC BY-SA 4.0	Alexander Migl
toyota|2000gt	9/97/TOYOTA_2000GT.jpg	CC BY-SA 3.0	
toyota|corona	e/e1/2000_Toyota_Corona.jpg	CC BY-SA 4.0	User3204
umm|alter	1/1a/UMM_Alter_II.jpg	CC BY-SA 4.0	Petertumble
umm|cournil	3/3f/UMM_Cournil_1983.jpg	CC BY-SA 4.0	Petertumble
volkswagen|golf	8/8a/2020_Volkswagen_Golf_Style_1.5_Front.jpg	CC BY-SA 4.0	Vauxford
volkswagen|golf plus	f/f9/2005_Volkswagen_Golf_Plus_SE_1.6.jpg	CC BY-SA 4.0	Vauxford
volkswagen|polo	7/79/VW_Polo_beats_(VI)_–_f_03032019.jpg	CC BY-SA 3.0 de	© M 93
volkswagen|up	d/d1/2013_Volkswagen_Take_UP!_1.0.jpg	CC BY-SA 4.0	Vauxford
volkswagen|lupo	b/b6/2002_Volkswagen_Lupo_E_1.0_Front_(1).jpg	CC BY-SA 4.0	Vauxford
volkswagen|fox	1/18/Volkswagen_Fox_2015_in_Punta_del_Este_01.JPG	CC BY-SA 4.0	NaBUru38
volkswagen|passat	9/9b/VW_Passat_Variant_Elegance_(B9)_–_f_18052025.jpg	CC BY-SA 3.0 de	© M 93
volkswagen|arteon	5/5d/2018_Volkswagen_Arteon_2.0.jpg	CC BY-SA 4.0	Vauxford
volkswagen|cc	c/c4/VW_Passat_CC_2.0_TDI_DSG_Reflexsilber.JPG	CC BY 3.0	Thomas doerfer
volkswagen|jetta	4/49/2025_Volkswagen_Jetta_SEL,_front_3.28.25.jpg	CC BY-SA 4.0	Kevauto
volkswagen|phaeton	2/20/2005_VW_Phaeton.jpg	Public domain	Bewibble at English Wikipedia
volkswagen|t roc	1/11/VW_T-Roc_1.5_eTSI_Style_(II)_–_f_05052026.jpg	CC BY-SA 3.0 de	© M 93
volkswagen|t cross	2/23/VW_T-Cross_Style_(Facelift)_–_f_22022025.jpg	CC BY-SA 3.0 de	© M 93
volkswagen|taigo	b/bd/Volkswagen_Taigo_1X7A0350.jpg	CC BY-SA 4.0	Alexander Migl
volkswagen|tiguan	e/ef/Volkswagen_Tiguan_III_IMG_8823_(cropped).jpg	CC BY-SA 4.0	Alexander-93
volkswagen|touareg	5/56/Volkswagen_Touareg_(2023)_IMG_2080.jpg	CC BY-SA 4.0	Alexander-93
volkswagen|tayron	d/d4/VW_Tayron_1.5_eTSI_Elegance_–_f_28022026.jpg	CC BY-SA 3.0 de	© M 93
volkswagen|touran	c/c8/2018_Volkswagen_Touran_1.6.jpg	CC BY-SA 4.0	Vauxford
volkswagen|sharan	5/54/2018_Volkswagen_Sharan_SEL_BlueMotion_Technology_2.0.jpg	CC BY-SA 4.0	Vauxford
volkswagen|scirocco	0/03/2015_Volkswagen_Scirocco_GT_BlueMotion_Tech_2.0.jpg	CC BY-SA 4.0	Vauxford
volkswagen|eos	1/17/2006_Volkswagen_EOS_Sport_TDi_2.0_Front.jpg	CC BY-SA 4.0	Vauxford
volkswagen|corrado	0/07/1993_Volkswagen_Corrado_SLC_in_Black,_front_left.jpg	CC BY-SA 3.0	Mr.choppers
volkswagen|id 3	2/22/2020_Volkswagen_ID.3_1st_Front.jpg	CC BY-SA 4.0	Vauxford
volkswagen|id 4	5/55/2025_Volkswagen_ID4_Pro_Redspot_front.jpg	CC BY-SA 4.0	LuvsMG481
volkswagen|id 5	f/f8/Volkswagen_ID.5_Leonberg_2022_1X7A0459.jpg	CC BY-SA 4.0	Alexander Migl
volkswagen|id 7	8/86/Volkswagen_ID.7_DSC_7879_(cropped).jpg	CC BY-SA 4.0	Alexander Migl
volkswagen|id buzz	4/4f/Volkswagen_ID._Buzz_1X7A6263.jpg	CC BY-SA 4.0	Alexander Migl
volkswagen|caddy	6/69/Volkswagen_Caddy_Maxi_postfacelift_in_Deidesheim.jpg	CC BY-SA 4.0	Charles01
volkswagen|transporter	2/2e/2017_Volkswagen_Transporter_BlueMotion.jpg	CC BY-SA 4.0	Vauxford
volkswagen|crafter	c/c9/2017_Volkswagen_Crafter_CR35_Trendline_TD_2.0_Front.jpg	CC BY-SA 4.0	Vauxford
volkswagen|amarok	3/38/VW_Amarok_3.0_TDI_4Motion_Style_(II)_–_f_05072025.jpg	CC BY-SA 3.0 de	© M 93
volkswagen|new beetle	8/82/2002_Volkswagen_New_Beetle_(9C_MY02.5)_2.0_coupe_(2010-10-01)_01.jpg	Public domain	OSX
volkswagen|carocha	7/7b/Volkswagen_Beetle_1200.jpg	CC BY-SA 4.0	Bene Riobó
volkswagen|pao de forma	9/96/VW-Bus_T1.jpg	CC BY-SA 4.0	Hydro
volkswagen|karmann ghia	9/99/1958_Volkswagen_Type_14_Karmann.jpg	CC BY 2.5	Sicnag
volkswagen|181	7/71/Vw_181_v_sst.jpg	CC BY-SA 3.0	Sven Storbeck
volkswagen|derby	c/c2/Terenure,_Co._Dublin_-_Ireland_(5994790023).jpg	CC BY 2.0	Mic from Reading - Berkshire, United Kingdom
volvo|xc40	2/27/2019_Volvo_XC40_T5_Momentum_in_Bright_Silver_Metallic,_front_left,_2025-09-22.jpg	CC BY-SA 4.0	Elise240SX
volvo|c40	e/e9/VOLVO_C40_RECHARGE_China_(4).jpg	CC BY-SA 4.0	Dinkun Chen
volvo|xc60	1/1a/2018_Volvo_XC60_R-Design_D5_P-Pulse_2.0_Front.jpg	CC BY-SA 4.0	Vauxford
volvo|xc90	2/23/Volvo_XC90_T8_AWD_Plug-in_Hybrid_Plus_(II,_2._Facelift)_–_f_03102025.jpg	CC BY-SA 3.0 de	© M 93
volvo|ex30	e/eb/Volvo_EX30_IMG_8923.jpg	CC BY-SA 4.0	Alexander-93
volvo|ex90	3/31/Volvo_EX90_autoMOBIL_Tübingen_2025_DSC_2740.jpg	CC BY-SA 4.0	Alexander Migl
volvo|v40	e/ee/VOLVO_V40_(2012–2019)_China_(7).jpg	CC BY-SA 4.0	Dinkun Chen
volvo|v50	e/e5/2005_Volvo_V50_SE_1.8_Front.jpg	CC BY-SA 4.0	Vauxford
volvo|v60	1/1b/2018_Volvo_V60_Inscription_PRO_D4_Automatic_2.0.jpg	CC BY-SA 4.0	Vauxford
volvo|v70	6/6a/3rd_Volvo_V70_--_09-18-2009.jpg	Public domain	IFCAR
volvo|v90	7/76/Volvo_V90_(SPA)_1X7A0384.jpg	CC BY-SA 4.0	Alexander Migl
volvo|s40	8/82/2008_Volvo_S40_S_Diesel_Automatic_2.0_Front.jpg	CC BY-SA 4.0	Vauxford
volvo|s60	d/de/Volvo_S60_(3rd_generation)_IMG_8468.jpg	CC BY-SA 4.0	Alexander-93
volvo|s80	a/af/Volvo_S80_D5_Momentum_(II,_Facelift)_–_Frontansicht,_26._Oktober_2012,_Düsseldorf.jpg	CC BY-SA 3.0 de	M 93
volvo|s90	3/3e/2018_Volvo_S90_T5_Momentum_front_4.6.18.jpg	CC BY-SA 4.0	Kevauto
volvo|c30	7/7a/Volvo_C30_1.6_front_20100918.jpg	Attribution	M 93
volvo|c70	a/a0/2nd_Volvo_C70.jpg	Public domain	IFCAR
volvo|850	4/4f/Volvo-850.jpg	Public domain	User Ksnaden on en.wikipedia
volvo|240	d/df/1988-1991_Volvo_240_GL_station_wagon_(2011-06-15)_01.jpg	Public domain	OSX
volvo|740	2/23/Volvo_740_GL_Estate_VS740.jpg	CC BY-SA 4.0	Terabass
volvo|480	a/ac/Volvo_480_hatchback.jpg	CC BY-SA 4.0	Christian A. Schröder (ChristianSchd)
volvo|440	a/ab/1991_Volvo_440_1.8i_(53480021339).jpg	CC BY 2.0	Rutger van der Maar
volvo|amazon	f/f5/Volvo_122_-_Flickr_-_mick_-_Lumix_(cropped).jpg	CC BY 2.0	Mick from Northamptonshire, England
volvo|p1800	9/97/1969_P1800_S.jpg	CC BY-SA 4.0	Calreyn88
volvo|es90	0/0e/Volvo_ES90_Ultra_–_f_29032026.jpg	CC BY-SA 3.0 de	© M 93
`;
const HOST = 'https://upload.wikimedia.org/wikipedia/commons/thumb/';
export const PICTURES = new Map(RAW.trim().split('\n').map((l) => { const [key, file, license, author] = l.split('\t'); return [key, { file, license, author }]; }));
// A Wikimedia só serve larguras certas: 250 para o álbum, 500 quando ocupa o ecrã
export const pictureUrl = (key, w = 250) => { const p = PICTURES.get(key); if (!p) return ''; const path = p.file.split('/').map(encodeURIComponent).join('/'); return `${HOST}${path}/${w}px-${path.split('/').pop()}`; };
export const sourceUrl = (key) => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(PICTURES.get(key).file.split('/').pop());
