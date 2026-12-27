import { add, lerp, norm, sub, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import { human, type Joints } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { around, cling } from './equestrian.ts';
import { inscribe, letter, spaced } from '../letters.ts';

const mul3 = (v: V3, k: number): V3 => [v[0] * k, v[1] * k, v[2] * k];
/** point by the head: own left, up, toward the face */
const onHead = (j: Joints) => { const x = norm([j.headUp[1] * j.look[2] - j.headUp[2] * j.look[1], j.headUp[2] * j.look[0] - j.headUp[0] * j.look[2], j.headUp[0] * j.look[1] - j.headUp[1] * j.look[0]]); return (a: number, b: number, c: number): V3 => add(j.head, add(mul3(x, a), add(mul3(j.headUp, b), mul3(j.look, c)))); };
const arm = (s: Sculpt, j: Joints, q: 1 | -1, r: number, end = 1.86) => {
  const [S, E, W] = q > 0 ? [j.shoulderL, j.elbowL, j.handL] : [j.shoulderR, j.elbowR, j.handR];
  const at = (t: number) => (t < 1 ? lerp(S, E, t) : lerp(E, W, t - 1));
  around(s, [0.02, 0.35, 0.72, 1, 1.3, 1.6, end].map(at), [1.12, 1.08, 1.02, 1.04, 0.96, 0.9, 0.9].map((k) => k * r), { folds: 6, amp: 0.012, top: 0.6, seed: 4 + q, fall: 0.3 });
  const d = norm(sub(W, E));
  s.ball(add(S, [q * 0.005, 0.0, 0]), r * 1.25, { k: 0.03 });
  s.limb(at(end - 0.22), at(end), r * 0.96, r * 0.98, { k: 0.004 });
  s.ring(at(end - 0.22), r * 0.95, 0.007, d, { k: 0.004 });
};

const PAL = ['#6f413f', '#d4bc98', '#5f7593', '#bfbabb', '#5c8a87', '#676365', '#caa693', '#c69178', '#414043', '#e8e3e7', '#7a777a', '#d7a56e', '#564442', '#93776a', '#586470', '#a66149', '#6a9fc5', '#ae7561', '#c0a176', '#2d2c30', '#dcc282', '#a78158', '#a3bdb9', '#8498a1', '#405085', '#fcbc4d', '#bbaa9f', '#8b5d54', '#3f4761', '#535255', '#d4cbcb', '#dca78d', '#7a9cb5', '#efb25a', '#d49372', '#ab987c', '#ad8776', '#d3845d', '#708187', '#b99195', '#9e8e86', '#6b704c', '#847670', '#d7c4b4', '#918e8f', '#e8be75', '#725e58', '#a7a3a4'];
const TILES = [
  '..............a.................................................................................',
  '..............aDvv...................................HN.........................................',
  '.............rGGaaa................................RHfks........................................',
  '...........knGHHfGar..............................kHGNaNGN......................................',
  '...........GennffGrGF...........................kHkk...kNGk.....................................',
  '...........aaanNNrnG.........................eGGkk.....kGkfn....................................',
  '...........aaGGnnnNG........................okHkN.......fkkGaq..................................',
  '..........GGakkkNNNGK.........aaaaFoo......kkkN..........fkGrqnu................................',
  '...........aaaaaaaaas.........Ksovqave..rkkkNq...........GfoakGoNo..............................',
  '..........BBBUBBUerBK.........kGnGGaoerGknn..............afGakfGHGG.............................',
  '...........reBrraDBBsD.......DNankknssanu...............DskfajfGkGrko...........................',
  '...........BBUBaCmrrmmmmsssKKKeeeeeevssv.............NGkkkNfGjGbGnarGKv.........................',
  '...........DeUBaCmBBsWvDaaaaaoeeeeervKK............NGoNkHfGGSGGkknnGGnnnq.......................',
  '...........eeJeaCmeDsDDevvvaraeDvaaDsmm..........kkfNkkGfiiNUtNoknGqnaannav.....................',
  '...........areeaKKeesovvevDeraDeODeDmmm........fHHNikkkGkHHNthjNNGfrsGrDsNkkkG..................',
  '...........arerrBBeemXsvjqsoosDeOvDeXmm.....kkkfffkkGqGnNkHktttkqkNoGHHGGkfGGGnNko.D............',
  '...........BrrBaeUBesasXoaojjqDeCvaJXmm....kHfHHffHGsKknuunktttNakNoGoaGGHHGfanGkkGaNv..vD......',
  '...........BUBreaBUDsvDeevsKosDesDaJmmK...HHffHfHfGoKqNRqNqSfnGSqSjfkGeabGGkfnnnGNDDovvaGNF.....',
  '...........eBUBesoreveJJJJooKseeeeeJmmKenkfifHRHffaKqNNROKFqnnoNtSaffkoGkoGfGnaonGkvJJJesav.....',
  '...........BrBresKeGaUUJeeevssDeeeeJmmKoHHfffHRffGKKqukfouFuoNLLLjGGfrvDraanoGneGHkaJJJJXK......',
  '...........eBUBesseBDUUreJJessDesDJJmOOkHfHHGRHffoKFuuifnOdFFStttGfGGGeXsDDDGfGGbbnDJJJJmOO.....',
  '...........reBBBsKeBaBUrJJJJssvrKveJXOOkfHHfrGHfaKKFNNffGquqqqNjjoHfGGnsssvDDGHnDoaDJJJJmOO.....',
  '...........UBBBBsseBSrrrrrreeqarsvJrsOOkfHfHffHfqKFKukkovNGNvskNFKNnnkHNGGqvDbRGrGHaJJJvKC......',
  '...........BBDrBrBeDSrBBBBBarvvesDeGsOOofffffffaqKKquHiaoqNvJWkbKvJonHHGGnkqDsnfHfGvJJDUKC......',
  '...........gCCCCggXXSjGoaaoavDvrDeGfsOOnfffffffouuNNqfikqDJDJWeDKKqfkGHHfGnkNKFkkkaDJJjtsC......',
  '...........ggggggggCSjBsKeoGKvvrerffvOOoffffRRfobbNrofffNvJvDWJJOsfffGkffHHjnNqonnnvJottKCC.....',
  '...........gggCCOOggUrSooaekvaDrvaffoOOoHHHRfffooBrrrkiffasDDDvsFGffffGkfffGaanNankvvvUtKCC.....',
  '...........gggCCmmggUeoBaGroSSDrmoffoOOoHHfHfHHaJBBrraHifveKFsvseffffffGnGnnneannoGaoBthqCC.....',
  '...........CgXggmmCCteDjoGGokSarKorfnOOqkGHHGGGoJBtrrJoffvWeJDOsrfifffffGNnHGDDDnnqsBtLtKCC.....',
  '...........XCCgCmmCXUeJajajojGaGokffaOOoHHfGkHfaertUrrvHHsmaaOdKoHHGfGknnfkGGnaDGGooBtUBqCm.....',
  '...........XCgggggggUJJeaBUGoBaGffffnOOoHHfRHkRGDrUtBreNNDBUasVjBSkHHkknnnfkoaGGGaojBtthucC.....',
  '...........CCgCgCgggUJJeJaSLfSGGffffaOOafHHRGHRkaJBLfrrseJrUWthtvBtkbHHnnnnfGkGGGNGaBtttKc......',
  '...........gCgCCgXXgBaJJeJvqNoGkNkfHoOOafHfbHfRHarrLfrrvBreUDUtjDJrtSNneNnnkfGoDNNkjBttUFOC.....',
  '...........ggCCCgggCDJDvveJvOoHRKofioOOoHHHRfHiHfarBrrejUFerBBSvDeJejaNoNnnnGGfNqkGkLttUFCC.....',
  '...........CCggggCCgvJJJJDvDsrHRKuHHsdFoRHRRrGfffvvrrrvjFFKeUaKmWDvoBUUvGbGGeoeneqGHLttUFOC.....',
  '...........gCCgggCCgveJJJJJJvGRRoNRHsqunRfHHHHfHiNFsevssqdFsrodImWdrBUtBnHGaoAbGGevjUttBdOO.....',
  '...........ggCgCgCCsDDvDDeJJDNHHRRRRsddaffRRRHfRfGFKKddSUavaajjqFmdrBUUBGfbnbRkGGGaooUtBIOO.....',
  '...........CXXsvsKDeJeeeJDDvoookRRHHsOcoHHfHRRRRRRKqBuduXggraattossrrrrDGffGnknrGHkoaojUdOO.....',
  '...........CXqqvesFKsKKssssvRRkokHHHsOcoRRRRRRRHHioqtSjtaQgsYCLtWvKrrrrDffffHHkkbfnSrrajFmC.....',
  '...........COAAuDveJeBDvDvvvRPfknonGsdcoRRRbRRRHHRGdrWaBavthYYogQXsrrrrvfffffffHRkoUBrBBKCC.....',
  '..........WCCFKsKsDeJJaBJeJaiLLHLqBNKKKe...........KCQgvgXthaaUvgXjLfBBvGGGkRRRHGasjUBBadCC.....',
  '...........CCOCsOKFFKFFuKKsniLiLLqHHHkK.............OgrBggaaWBUBDqShhhhKdImD......DSUBGadCC.....',
  '...........gCCcFjCeJJJJJvsvkHRRtfqkfLRG..............jUUXXeWWWUoooShhhtXgEEXD......UtBeDdCg.....',
  '...........gOqVNtFFeJJeDJJJkPRifGNLLLtrD.............FUBKeeDWrjKKFSthhBggggCO......UtUGaIXm.....',
  '...........CONSSVLdFsFFFFFKRtHtifNttLLJe..............FOOsDvaUBKOOStthoXXEgC.......UUUBadXm.....',
  '...........CcduududdvDeeJJJRiiLiLNUUiLJDD.............IOOqsYOUUSBvvDDSDsXEEE.......UttBaICm.....',
  '...........XOKIdIIIddvDDeeJRRLfLkqHfLteeDD.............djtBccjSFjeeeeDCCggEE.......UttBrICO.....',
  '..........XmOKqqqKFKFKvKDssHLLiLGuPiLLeeev..............jUSoaBOmDeeJevoRkbqK.......UhhraTCO.....',
  '...........COoSKKouKquDDDeDHLGGGnoaarreeeDv.............KFKKFFKvJeeeDXNRRRRoK.....vthtardCO.....',
  '...........CFooqoGkjvaoKKsoiLfiLGqqoKqjkGjjv...........sqopqKsKDJeeDevBessNos......LhhGGdXm.....',
  '...........CCuMqBffjoGoDvvoitfLfLNoqoKaBkvo............FdFqppKDeDrDDXnBBDXvo......DBttreFXXJ....',
  '...........XCKHFuSSoGBaeeeeHifLLkNkFqaffkVi...........soFFKpoooosDssBGnUrvXM......vLhhrDdXmNb...',
  '...........gCCqoGNjkoBamXXskffhLGoHkFaGkkii..........vojqFKFofiiNOKqrBGBUBs.......stthrDICcRP...',
  '...........CCCYnGGBkNGsggggkLLffGNifFNGjkki.........DsBrrBqqfLLLqdKuUBaDJWF.......DUUhavTccRPa..',
  '...........QYCYvaGLHkLogQQQsfhLHbqiGFqGGkkS.........KarrernNfLLfFKKqrBeDXX.........tttaoICOPRa..',
  '..........XQYCCFuFkLLSKOgCmsHtHHkqkkFKKGLLj.........jnBrrnnNoSSNFdKNBafrDM.........thUGaTmdPPa..',
  '...........YCFCFoFMuNdFKFKqKkfHLSNkqNNFdKKd........qBBaeBGoosNkqdFKoeraDu.........DUtBraTmFPP...',
  '...........YCFOFNVfLSdddKuuKkiiLSNHkhLNITTd........aGBrrGnooNkjFddFvetev...........UtGraICOPP...',
  '...........CYCOqoqSSSFdKFYCOqiLLkNkuVVNdccs.......onUBeBGGjKNkkFFFKNnBads.........eUBaraIgmPR...',
  '..........DqkkkqNojGrFTKFcFmXHtfNqjULLLjOO........arBUBrrrjKkkqKddqveDdBo........FKUaaaaIcORP...',
  '.......dOOvooqqFqqoaaKFCCONaCaffaquuuqqqFOv.......vDrrreeDvKqKKKKKsvDFDeJs....FIKdKaaoaDTCORR...',
  '......IeJJKeJJJJJJJeevFKqosssvGGqjUUUUUUjOe......DjBBnGaGqIIOggXXgssOarDevK..KdIKOKaaoaaTCKRR...',
  '......FJJJseJJJJJJJJJvuFnnnnnnnjSNquuMMuFKD.......arBerNIdddOCOOCCKFFrrevT...FddKdKnGaaaTgmPP...',
  '......vJeeKeJJJJJJJJeMuFnnnuddKNVjBBUUBUBoBf......jBeeenqFdICCCCCCOOCMBvI....oqIFqonGaaaTgmPP...',
  '......veDDdJJJJJJJJeuMMNunnMeeeFOcYYYYcCcOGiG.....qUUUUBaKFdXXXXmXsDgmF......GfGGfjooaaoFCmRkn..',
  '......DrraIJJJJJeeDdNbRbFnnFeeeFdcccYYIIIKNifG....vuGnrHtvOOITTTTToaGF.......kkjqFKAoaavdCmbPn..',
  '......DaaaFJJJJJesFXKuuNKOcIJJJsNLVkNuqCmCqHHfG....FvBBGGsdOXXXXggvku........oakvssNGaavTcOPPn..',
  '.....deDeedsveevFmWWsunuFIIFJJevdGLiLLtiLtkffffG..XFnnDsqAFOCCCCCCKs.........BGNaGoejaaaTcOPPn..',
  '....DFeeeDdAMFMFWggWvMPbbdIIeJJDOmihhLLLRaGkffffkevsaovsUHFOOcddOOv.........aGGooBaeooaoImOPRn..',
  '...uuIreeDdPAuMsWEWgCMAbAsIIvJJJTgoihZiilLhkfiiHGGeovaraBBFOQQEEggW........GfjaooGaeoaaaImOPR...',
  '...uuIeBBadAMuAuCggWWbAAuKddseJJdCgnLhLLhLLkHHiiifGKvnGGGBFIcccccc........GLfGakGaqaaaaaTmCRR...',
  '...quIerroduAuuMEEEggbPAbqddKJJJKCQgLhttLLhtVLiLhLfqFXaaGodggCCCCCv.....GffiLGqoqjSaaaaaIXXkkN..',
  '...uuFDeesFAAuMuWWWCgKAuuumdFJJevOQQvLiLttffHLiilhtSXggCCvOXgWggXWDr.fffiLiiifqBBUtoaaraKsmooo..',
  '..quudDDDsqGuMMMmEggCCMNNMKOIJJeeOgQgXHLLfffkHLhhLHHmgCCCCFINHHffffitffBiiffijGBBUtoaaaDvKDIDv..',
  '..quudeeDKubAbbuFECWWXbAAMsdIJJJJIgQgCKihhhfkkLiPRRRNOCCYOTIViHLffLiLiiBHovoGofBBBLaaaDsDssvFDD.',
  '..quuFvvsFdukbbAICgggWMAbuoFIDJJedgQggXsihhhfNkNbNbkGFOYYcTISfffffLiiLiiaKsOKooaGBSoavseKeFDssv.',
  '..qqoveeevCCFKqKOCgCgCIuuduOdveeJsmmCCCCKHfGGaGSSfGeGodYYcIILllfiHLllLifavvvssKvvvsevDsvDsedDsv.',
  '...qqveeevOcuqFOcFCggWdOYYqmdvJJJJJJJJJJevBBBaSHVVkaNNOCYcTNLllfiHLllLifqKsvKvvDDeDvKseKaSUvFv..',
  '..qqqveeeeFIMFFuMFCWggduFcMmOdJJJJJJJJJJJvfBBaoNkssvKdcCCcIfLiifilLiiLifvvvsKsKKFOKGoFattVqsae..',
  '..quuveeeevdMuAAAMCgggdMuuNmOdJJJJJJJJJJJDfBBBjVVFFKKFCCCdufLiffiiLiiiLfKKKssvvDDoaGSouudCKRk...',
  '..uuuveeeevFuAbuuudEggdFFMumOIKmsKKKKsdFFFoooooSGonoqKCCmdNHiilfiliLffLfvvvsssKFoGGGSqoFTCKPk...',
  '..uuuFDeeeeFIquuquuFFFdMbAboOdcdKsdvssevveKeDFvJerGfGOCCOFGffiliiiiLffLPoFKKFsDoGSGLNaaFTcdRk...',
  '..quqTKeeeevFFFMMuMMMMMuAbuFCIdIsDFevsevvDKeeFv....esCQCFkHffiififPLPPLfaDDvssoajStSoaDFTcFRk...',
  '..quqTdseeevIdMFFFKFuMuMuuFmXdIdsDFevKDvsDKDeFDe...DgggIafffLfififfffkoqdKFFFooajoSoaaouTcdRn...',
  '..quqIdFDeevOcMddccMdYFFuAuqmOcIKDKDvKDvsDsDeKDD...mggdDsouNouuKKFdOcXFFIsOOOoajqaKaaaaoTgKPk...',
  '..qqqIOOFajBoAAFduMuuuFdAAuNsOcIKDFDDKDDsDsvDKeD..vCCI..KdTITIIccFTcOdFdSaOcOvoqoKvaaaaoIguP....',
  '.JquqIOcIGffGAAbAAuAAAAAAANnsCccKDKDDKDDsDsvDFev...OT...KddFddIOOFIdOIFsKvFIIKKoFmvaaaDoTCuP....',
  '..uqqFcIIGBBBoMMuMMAAAbAAAuqqsccFDsDDKeDsDsvDKeD.........ITTTdTIdKcddKmssmKTFImXmDeaaaaoTCMPn...',
  '..quqTIdFoBBBadduuudduAMIdAqqNKOdDsDDFDDKDsvDKDD.........dddcIIITOKFsKaKoHnIFOXXvJJarraoICuRn...',
  '..quqdddFFBBoooAAAbMuuMMMqquuAuOIDKvDFeDFDsvDKDD.........dIFYTTIIFFsmXKRRRksXXmdJJJDrraoICuP....',
  '..squddFdFoqqoNuAAAMbAuuuAuuAANmIDsvDKDDKDsvDKDD.........IdIcIIITFqdsKquuuuKmKddJJDvvssKOsok....',
  '..vqqdMuMuuqouojFFmIMubuFdNNuusIFessDKDeKDsvDFDDv........dIFIddFdqfroqaGajNqsKOFJDFdTTKIYuPR....',
  '..DKsKoooqqooFoNsKmKsooqFFoqFKsFdDsvDKDDFDsvDFDDv........IIddMTIdoNojoKssjGMKoOTJDIIduuTgAPPa...',
  '...J.JJJ..DKaKaoXggm.......JJ.JKKFqqqqqqqqqKqqsss........TFIddTKTsqqBFKOOaaFoqqIJvuNRRudguPPa...',
  '..........JsoKmXgmmmD..........dFFkHHHHHkHNqkffffo.......dIFFFdFIqoojFKFoBGqNFNKJDkRknqTgbPRr...',
  '...........KXgggokRks..........ddookHHiGGiNuNffffa.......dIIddIdFjBkNGBBBBfkuNdKJvnneJsIYAPPr...',
  '...........DOggmkHtRq..........FMarqHfHGHiNukHHRRN.......ITIIITFdbGNqBfsmqoKNuodJvJJJJKTYAPRe...',
  '...........JdmgKkLhtN..........IFGarqbVNNNNNLNRRfk.......FdIdTTdIbLSGBSBquOcjKoFJvJJDKFdCbRPn...',
  '............vICKkkRPbD.........KdkHfShZtSuhhhjiiiH.......IIITITKTqNNNjfNIXccqsmFJvvdITFTCAPR....',
  '..........DerKcCqRRRRs.........IdIGfShLLUMhLLSHiii......FITTIdIFIqkNkiHdOCCCmomFJvIIIIdIgbPP....',
  '....sK....KvSedXgXqqs..........KdMiHkhSttMLLLSNRRi......FITIdTIIddqNNbuOCCCCmKIFJsdubRuTCbPR....',
  '....FK...vdsjJvIOCgXgm.........sFuPPfLVSSuVtLVNiiik.....FKdTOTTcONkkNFdCCCCCCgXKJskRPRuTCAPR....',
  '....FK...vIKSJJsFXCmXOJ.........IIfifGbkNudNkNuHilHs.....IdOCmmXmssouIdXXggggggKJoRRneFIcbPP....',
  '.....F..DmmFSJJJImXmmmv.........dIqfRbbNbAIAAbbbiiRq.....dFaWWWXggggggggggmXgXXsJoaJJJdTcPPR....',
  '....sF.DmmXdBeJJecXmXms........IKFFanoooooFvooNoHfH.....FOmrBUUUaUUUBBBBaDDDWvdsJDJJJJFOCbPRe...',
  '...eDdvmEEXdBDJJJsOEXXK........IdaFqGsIKqkFoqsqoiifo....FFvWvWWXggggggWggWWWDaKsJDJJesFOmPPP....',
  '...KvmmXXXXdBDJJJJOEEXm........dufoFGHqJaiKoGqFNffHk....FgWDrBBrjjjjjjjjjavvvadKJDvFdIdcCkkk....',
  '...ssXmXXmXdBDJJJJKCmXm.......KIuffqNfiNkkKqHiRFHiff.....avXDDXgWWgggggggggXWDdKJFTTdFdcCbkP....',
  '..vvDXJJDmXOBaJJJDKOXXKJ......KFNffGqGfHGNsFHiNqkiif.....BSKSSqFUUjMUtjFUUooBrdKJFdubRIccbkP....',
  '....eKJJJJsdraJJJvKFssv......JddNiiHaMfffooFGGNuNifi.....BBdKKdFFFdIITIddMdMNjdKJqRPPkFmmkkR....',
  '.....FJJJJeKraJJJFTddId......sdINPPPRqNkfnnqnHkuulii....jSBFJJJvaaavJJJvaaoqvvIsJnRRaJIOmkkk....',
  '.....qJJJJJDoaJJJIuITFK......FdIMPPRRkINbkRuoRRbuiiij...arjKJJJCDaDFJJJXarroJJdsJaeJJJdOckRR....',
  '.....qJJJJJJvvJJDTRNddF.....edTIMPRbRRoMRRRbuRPPMiiike..KKKFqKssvsoFsvsOqooFDJdseeJJJDFTcbRb....',
  '.....qJJJJJJJJJJJIbRkNF....JvdTTMPPRRHRoRPPRIbPPuiiiHv.soaaqrKJJJXarrvJJevaaasKsJDeDKIKOObRb....',
  '.....sJJJJJJDeJJJKMRRRq....JFdTduPPRRRRNuquFvKuqqfiiiaJsvvvKqIsvvCvardJJJCaraFssJsKTIIIcCAkb....',
  '.....FJJJJJedDJJJvTMRRq....JdcdIMPPPRRRPqFFuqFuFFNiiijesvossJJJvvvssvvvKqsoKsvKvJITIuNMcCARN....',
  '.....KJJJJJdFKJJJJdTMRq....vFdIdMPPPPPPPbFubRIkuNTiiiHsKvsvKDeJFDvvXJJDqaavXJeKvJIFbRRudCbRb....',
  '.....sJJJJsTdaDJJJsTTuu....dddTdMPPPPPPPPuNNbFNkbMRlikmXXmmvasDDDvvvDvvvvvvsDDsvJvnPPRFTcbPAJ...',
  '.....KJJJJIFoaoeJJeITTI....dTTTIMPPPPPPPPuuMbuNbbbuHGFCXXXXorKeJJXDaaKeJJvDaavFvJskkreKTObRb....',
  '.....FJJJDIvFKooeJJdTIdv..sKKKKKuHRRRRRRkNbuuuubRRTFMAYmEXXssssssKKqqFKssOKqqFFvJvDJeJsTcMRA....',
  '.....FJJJsdsFsKaqJJsTTOX..KIIdIFqkkkRkkkkoqKFsKosssduMYgXXXsJJJvvaasJJJDDDDvJJKvJDeJDKFdcqNA....',
  '.....dJJJFqooovvKsJJTTOODedcccIdMPPPPPPPPPPOYYFBQaUIAndCXXXFsssOsoodsDDmsvaKDJsvJDvKdTITCAoNe...',
  '.....FJJJdqovapqsseJFTIXXKIIcIIdIHHiHHHRHRfKYYFaCUUjMbdYEEXveDeJJvaaKmmmmmmmOOKvesITIIKdCAbbe...',
  '.....FJJJIqqaNqqrvsJvTdXXvdFdddIdHHiRHHiiiiFYYqvgUUUIAMCEEEsvXXJJFvmWWXXXWWWWXKsJFTIuRNIgAkN....',
  '.....FJJJIaFmKaaDmmDJTdEXXKFIIdIdkPPlPPiiiiKYYqaYBUUjAumXmmIIIuoFqXXWWXXXXWWmFveJFqRRRuTCbPbe...',
  '....JqJJJIoqFsaosKKssFFWgWXXXmXXmoiiiiiiiHfKYYqUCvUUUMbsqfGjkkNjBBqXXWWXXmXFFveJJqRRNvvICbPbe...',
  '.DDaaqarrdduuFFqNFFKvDXXXXXXXmmXXFPPPPlllRiKYYqUCXtUUjujjffGoarBSiVmXWWmFOcFJJJJJNkoeJvIObPPe...',
  'JaaeeqajaKcdXFjuNmFqFddFdTcIOdOOmdfiifiiiiiKYYqUCXUUUBFGkHfHooNVLHfoXmFIITcIJJJJJuvJJDKIcbPRe...',
  '.aaeDqraaqKOsqjknFNNFKKFdcccccccOOkPPPPPkPiKYYKUmYBUUUjqVVfikGuSfkqNLtIIIdddJJJJJvJJsddICbPR....',
  '.aaDDqarDvqCqSGjaNVNdKKdIcYcCCcCOOoPPPPRHPisYYKUBCmSjUUFGNiLfNoNqVhZZSFFdMAdJJJJJvsFddITCbPRe...',
  'JaDDDFaeDeqqOjjqookqdFKFFOCcCCOOOmKRiiiiiHiqYCKUUsYvSUUSuNkGSojShZZZtMdIdMbddFKKsFKFFFdFOdqFvsv.',
  '.areDqaaaDvamuVaookNFKFIdOCCCCOOCCOkPRPPPRHsYCKBBvCXBBBBFquGNShZZZZhMFITIMuIIdNRRbbbbknFuMFcdds.',
  '.areDqaeeeeFICoNNNNoFOIdIcgCCCCCCmKuHRRRRPROYcKBvYXUUBaKFqqVhhhZhZVIIFITMMMTIdRPPRPPPRRubbbddFs.',
  '.aarDKaBBrrKFOFuuqjqdFIddqFoFKKKFKKmKuKuuqKOCmFFYXtUBqIMjVUZZZZZZVdTIIITbRudIFbHfRPPPPRqNbuFFKF.',
  '.rBBrmaBBGBKIIKrGaaKdFKIFNufubbMAAKXOdXOdXXCCOKOdSjjKFFLZZShZZZZVddIIdIIubuIdFkffffiffGuNbNAuFK.',
  '.DaarKaaGaaFKsobNNuKKKKKTNNfubbMAbuTFOTOOIOcOIKdmXkkFOjthhStZZZbddIITIdTdTIddFGfffffRPRquAAAudI.',
  '.eSaaqaarvKFkkkkkkkIdKIKTckfNNkRbbbFKmImXIOOddmgQQXkkFthtZttZZpKIIITTTIIIIIIddbfffRPPRfFuuuuuFF.',
  '.vqqovvsssFFFquFqqqddddFKOnkGjokkNkKKsKqqqqsXXQQQQQXnNZZthZUtudKOIddFddFFFdFFKbRRPNuuHfuuuMANFI.',
  '.scOIdFdFcOccccccYccOmOOmvnoqNNqbNbuuPPPPiRmQQQQQQQQOLZhhtZtqoIDXvvXsWvsDWKDvKGRPPkHkffqMuuuudIJ',
  '.KIIMMFdmCCCCCCCCCCCCCCCCGkussFubsFFMPPPPiRdgQQQQQQQMhhhhhhooRdDXqXmoWauDXFDvFBkuNPRRPPquqquuFF.',
  '.KIdIddOCYCYCYCYCYCCCCCCCGNHNHuNbuRuuPPPPRRFFgQQQQQCuLLLthLqkkIDXoXmqWvqDXdDvqrfHPPNARHquuquqdd.',
  '.KdFFdFmCCCCmCCCmCCCCCCCCoHikiokAbRuMRPPPRRKFOgQQQQdKFFIdIKkRRdDXovmqWWFDvdDWdGPRiHRbRPouuuFdsK.',
  '.KIdIdmYCYYYYYYYCYYYCYYYCKuHfHqFqNkqbPPRRifFOOOgQQCKsvDeJJKRRkIDWqvmqWWFDvMDXKaPRNoHRbPobbudKJ..',
  '.KOFuuXCXCXXXCCXXCCCCCCCmdIkifNMubkKAPRPPifddcdmgQdssKFFIduRRkFDXovmqDvqDvFeXdaPbbRRRuuuAbuKv...',
  '.dIcIumYYYYYYCYCYYCYYYYYCdFqkHuuuuqIAPPPPPRFIIdImXvJJJJJJskRRNdDXovmqDWFDXFDXFrfHHHHHbbNAbAd....',
  '.dTITdXCCCCCCCCCXCCCmXXCXIIHkkqqknuIAPPPPPRdTTFIKFJJJJJJJKkRRbdDXqvmFDWFDvMDXdGPHfNNPPPNbbu.....',
  '.KTTITmCCCCCCCmCCCCcccYYmKqffksobbsdAPPPPPkdTIdIFvJJJJJJsXXRRRFDXvDXFDWFeDuDsKGPRPbbPPPNAbu.....',
  '.FIIdImCCCCCYCCYCCbNkGkHGKHfifkddIIFuNubRRkqjqqudJeeJJJDOQgvRkFDXsDXFDWFDWMDvFaPPRbRPPPqANI.....',
  '.FdTITmCCCCCCCCCCCRbbVkiGGiiiiNFKFdFAbAAPlbjZZhtFeknneemgQQgvkdDWKDWFDWdDXKDXFDMuRkuNiHoAuv.....',
  '.FITIdOYCYCYYYCYYCPNNHRfNfiiiikuFdFdMbAbbPRjhhhSDnbRkJKgQQQQgvFDWKDWFDWdeXFDXdrfHRHkNuRNud......',
  '.FIdFdmXXXXXXXXmXmPNNHkNffillikMuuudFMubbPbShttuJbRkJFXQQQQQQgFeXsDWFDXFDXdeXKrHffHRRRRNuK......',
  '.FFKKFOYYYCCCCCCCCPNNSuiffiiiikubRNuuFFdFkRjttUsaRRJsovQQQQgQgKeXFDWMaXFeXFeXdaHukfiiiikdD......',
  '.KsKsKmgmmCCCCCmCCPNNHkiffiiiiNbPPPRbNMuFvkjttjDnkrvqSUrQQQQQgFeXFDWMaXFevdDXKrfGffHHuHkI.......',
  '.FKKKFOYYCCCCCCCCmbNNHkifHHHHHNbPPPPPRGbudNqjjdJknDoBUttvQQQQQdeXdDXMaXKeXFDXdDFGfPPfHPNF.......',
  '.KFFFFKmCCCCCCYCCCkkkGNHGGHGHHkPPRPRRPPRAuKqooKekDqSUSSUSXQQQQdeXdeXFaXdeXdDXKsddHiPPPPqI.......',
  '.srajaarmXmmXXXXXXdGGGGjGaGBGGkAbAbbbbAMAAMjBFDaDqStUUSSUUXQQQdeXIeXMaXdJXdeXFoIIuHRRPNFdF......',
  '.FoNNNooOCYYYYYYYOTHiiifNfiiiiGNNrGGGkkqNNqaBKJDdjUUtUSUtSBgQQFeXFeXueXMeXFDWdoITIMNbMIFTFd.....',
  '.KNNNNNomXXXXXmXXmIHiiiiuNilliGAbffffifMbAuoBsJvvaSSSttjqojsCgIeWIJXFvKFDXMDvFvdddddIIIIITFF....',
  '.KrGGkkkFFIFIIdTTdIHiiiiMdkRRRkbbiiHHPHuHHHuaeeFkGjjSUjGGiifGKdJWIeKveJJvsdDXdvFdddKFFdFIIdIF...',
  '.KquuqqqubbAAAbAbMIHiiilMNbbbbNAbffffHHqbPPNsJJFNHffaffffHHifGoqsdse.....evvvDKITTddITTTIITITT..',
  '.suuuuOCccOccCOOOKIRiiliqnHHHRkbbNbNNNNqbbbbFJeoNliiHfffffiiiiHHGe.........JJeFIIIdIdIIdTITFIs..',
  '..JJeKOCCCXCXCCCmmdkiiiiuNRRRRkbbNNNbbbubbAAFannoiiiiiiififiiiiiH...........JvdIIIKrqdIIdIdIIK..',
  '.....KOCCYCYCYCCCmTRiiiiqkHHGfGbufffHHHqbbbbqKssoiiiiiiHfiiiiiiiir...........FdIIIDrevFTTTITd...',
  '.....KOCmCCCXCCCCXTRiiiiukiiiiHAuuuANbbqPPbRRddFqiiiiiiifiHiiiiiiG..........JFTIIKeeeeedIdIII...',
  '.....scCCCCCCCCYCmTkiiliMkiiHLiAuNAbbbkqbbRPRuFFofiiiiiiGifiiiiiiH..........DddIFeeevOmdIdIIs...',
  '.....sOCCCCCCCCCCsIRlliRukHHiHGAbuAuMuqaquNuNFTToiiiiiiifkiiiiiiiH..........sIIdKeJDOSccITTd....',
  '.....vmCCCCCCCCCCsIkiffHqMuNbkabuFMFqGBBVNNoooKTNiifiiiifFnHiiLLii..........FIIdeeeOjSYYITId....',
  '.....vCYCCCCCYCYCmTkiiiHGHHkbuoMdFqoGBBrjNqqoGodkiiikaiiidsuiiLLHiG.........dTdKeemotSYCTIds....',
  '..aa.vsXXXXXXXXmmsdkHRPRRPRHiHGuuqjBGGkaoqqqoGGIkifiiqfiiqvskiiiHiH.........KDdDeXmSSjYYddd.....',
  '.ekkasdTTTTTTIFIIFTNRRPRRHRRRiGuNuuuNGjojNNNBMMdkifiikriiNFeoiiiiii........sssKeXsUSBjYYTFF.....',
  '.ejjooFITTTTTTTdTKINHRRRRRRHHHGuuuNGGoFoNkjNBMqIGiiiiHvflkFsvNirHiiG.......FvFDDOhhttjYYcdd.....',
  '.ejjkNFTTTITIITdTKTuNNNNNNNNkNqMqGjuIIIFbGNNBMMdNiiifHueifFKvskHiiiG.......dvFDCtZZZZjYYOII.....',
  '..aaasKTTTTTdTTdTddTTTIukNkNNNuFIdddTTIsqNqqjddFkiiiiikDrHdIJeKHiiiG.......KDFvFNuqthSYCOII.....',
  '.eoooosTTTTTTTdddddIITTkliiiliiFIITTIIIIIITIITddNiiHliioJGqKDDJoHiiH......ssvKddIdFTNoCYCFK.....',
  '.ennasmTIITTTTIdFIdITdIkiiiiiifddIIdddIdIITITTIIkiiiiiiNeJqFFFFFMHii......KsvmdIFdIdddCCCFs.....',
  '.enkkKXTMMMMMMuddIFITTTNifffiifqFsqFFKdsddITTTIdoiiiiiiHsJvvJJJJJoHlG.....KsXsvJJDKIITYYCFs.....',
  '..ooosXdITITTTdIKdFTTITjliiiiiHbMAbAMuMMddFddddFNiiiiiiiuJDKvDDDvvoHG.....IssJJJJJJKdTYYYdv.....',
  '..vooKsddTTIITITTIFTTTIbliiliiHNFNNAuqMMdIddeevFNfHiiibNFDJJJJJJJJJoaDDeJvdOJJJJJJJJdTYYYF......',
  '..ookqFITTTTTTddIIKTTITblilllifuMAAMPIITKIdDJJJsNfGrGGFFddKKsKsKKssvKsvKvKOqqsvvvssqITYYCd......',
  '.eVkkqITTIcTTTTTTTTdIITuilllllHuuAAMbuAIKIdvJJJJNiifiiHfdIaoquuoFquqqFdTTdIooouNuNqjFTYYYF......',
  '.eaoGNITcobucTIITIdFIcKulllllifbAAbMbAAMKTIKeeJevHiiiiifdToKsFsqMKFojdIIIdIvFFNooosjdTYYCK......',
  '.enGGNITKuNFFTdTTTIvduPbllllllfbuMMAAAMMKdIdeeeeeqHiiiiHIqooooqMoqsojKddIFFGoFNGvFqjuIYYCK......',
  '.eVVjqddNbMbuIddITseTuAblllliifbMMqMMuAMFIddDJeeeeNiiHHHdqqoGjjNsqaoasdFFKKGGuNSSGSSuTYYCK......',
  '.DNNasddKuPKOTddIIeJIbPblllliifduAAMIMbMdTIdseeeeevkiiiHTsKFmgQdvOQCasEEOIFGouFSSSSGFTYCCK......',
  '.ekkoqKMIsqOMMIIIs.JddMblllliifIMAbAbMMMddIdKeeeeevFHifaIKsKXggOOmgCovEEEEFjqNNkSSaIsFCCC.......',
  '..NNNovTdITTTIIId...KTTulllilifFAuAAPAMMdIITdJJJJJJeqoWWmmKKmXcOdddXsFmEEEODoNNNSqMKdTYYY.......',
  '..FFdFdddFFFFFdIv...sFdqiiiffifKuqNbNFFFFddsveJJJJJJJDsWWWFmmOXXXmXOOOOEEEXdXXvquojddTYYYF......',
  '........e...........DTTuliliiiiIMbRbAuuMdTIudFqFFFKdOOKOKWKXWXmmmmmIIITIITTdKKOXSSjIITcccFv.....',
  '....................eTMbllllilHdMPPMAbAMdTTNuMuqqomOmmOmWWmXWWWXWmITIITIITdIKOWgsSLdIdIIIIT.....',
  '.....................TTullllllHdMAbMMbAdITqNqIkNqWXmOIKmXWWmXEXOXXmdFFdKOOOFOXWWWsSoIIIdTIT.....',
  '.....................dTbllllllRdMbbAMAAIdINkNMNHWWWmOWXOmWWdEEOICEOTddddOOdmEWWWWWsadIIITIT.....',
  '.....................FTAllllilHdubbAbuuMIIjjjNdvWWggOWXOmEWmEEOImgOIFFdFddmEEEWWWWXddIIITdT.....',
  '.....................KTullliilHIMbAAbAMuINjNNNuKEEEEmEmmmEEEEEOIOgOIIsIdKXEEEEEWWmTdddTdIKF.....',
  '.....................sTuliiillHdububbbMFIuqquuFdWmOEEEEOmEEEmEOFOgOTFWKXWWmEEEEEdddIIdIdKIIv....',
  '.....................vTulHHiiiHTbbbMAMMKITTTIXdsFWmOOOOmWXXEEEdFOQmIFXXWWWWmEEEdIddFFdddFFd.....',
  '......................TMPilllRRIuAuMAuudITTTOEOmXImXEmOEmEmEEmdFOQmIFXXEXEEmXXWWXWXXXmXXWd......',
  '......................KNlliiliisqAAPAbAKddIImXmXgXXOddXEOEmEmETIEQmIdmEEEEEEEOOOmOmdmmmOmF......',
  '......................vqliiHliiFAMAPAuuFFIdKppFXEXEEEOEEOmXmOEIFEgOdKmmEEEEmEOvFvmdFvTWsqG......',
  '......................JqliliiffdAbAPAuFuVVVFdcOcOOOcOOOddKKWmOIFEEFvvXmEEEOEEOEEOmcEEEEdGus.....',
  '.......................qNGHSSGGKbbbRbddSZZZjmmmmmmmOmmEEEmImEEdIEgsJDEEEEEEEEIEEOdEEEEmqNd......',
  '.......................KdDWWWWmTGSGGSdIShZZppppppppJJKppppFTEmIIEEsJvEEEEEEEWFWmOdWWgXTIFT......',
  '.......................sdWWWWXOdBGfSVudLhZhpppppppMJJKppppqIOXmOmOsJvOOOOmmXmFWWXXXEEdTmOd......',
  '.......................KFWWWWdIdBGHVSudLhZhpppppppFJJqjppjjdTmEEgmvDvmEEgEgggOOOOOmEdIKEOIs.....',
  '........................KWWWWsIdjGSVBjILZZLppjjppFmJJqjppoppTImEmJJJJemEEEEEEOmOOEEmOdmEEI......',
  '........................vWWWWvIduVBGBjIShhSpjjpppmvJJDsFXsIpdIKXorrrerKEEEEEEEmEOEOXmIXEXdD.....',
  '........................vWWWWvIFqBBGGGddMMoossqqdKJJJemWmmIppdIXbPPPRAugEEEEEEdEEEEEOIXEXTD.....',
  '.......................JDeWWWWTIuVVVVVILhhppqsssvDJJvWWmXmdppKImNHnPnnsEmmmmOmFmmmmmOdOOmdss....',
  '........................DWWWWWTTqHVVHkdSZhpppppFmDDmWmXWmEIpppdTqPlPPbpFTFFmEOEEEEEEOdFIFqqq....',
  '........................vWWWWWTTuVHHHkdSZhpppppmEmEEmWXXXmdppppFIsbbNqdIddXEEEEEWWWXKpqppjjjM...',
  '.........................WWWWWITuSSSSNISZhpppppdEEEEXmEmXXdppppFTdppppITdOEEEEEEEEEXmWWppjSjjF..',
  '.........................XWWWWITqSSVVuIjZtsppKKmEEEEEOEXFIIpppppddppFFdIdOEEEEEEEmpppKpmmUUUUI..',
  '.........................veWWWdTuSSVVMdqNuspOEEEEmEEEmdIdpdppppppdMdmdIIdmEXEEEEEEEEEspspUUUUd..',
  '.........................veWWmMTuVSGSdTNZtKEEEEpppXmdIIpppKpppKppFdOEEcTsJvmEEpppppppppqptUtUMN.',
  '.........................vWWWmuMuNGGNTTNLtvEEppppKOOIppppKvppppKqpdXEEOToraFpppppppppppqjUUUSMA.',
  '......eJJJJJJJ.JJeJeeeeJJvWWWsuMMNkkNTTFtZjpppppdcYFpXsqppsjppppFmmdIIdToraFpppppspppppForrraMA.',
  '..aoeJJJJJJJJJJeJJJJJeJJJvWeWsuTMbHfNTTqZhBppppFcYKpppKdIpppppppFmTmmmmToraFpppppppppppKvrrroMA.',
  '.eoNeeeJeeeJeeeeeeDDeJJJJDXWWvuddNSGqIINZhUpppqIYKppppdOEmoKqpppdImmmmOdKvsFppppppppppmmaBBroMA.',
  '.eoNDDevDDvsDDDDsDJevDeeeDmWWXNIdNSGdTdNZZtpppTYmppppdXEEEFpppKddKmmmIdveeeKpppppppEEEEmrBresMA.',
  '..oNDDvDJJJesDDvDJJJJvDeeemWWWqIdNGBqIINhhhKpdcYmEppFEEEEWIpopITOmmKIFKsvsvadmmmmmmEEEEmeeeaKMA.',
  '..oNDDsJJJJJvDDsJJJJJvDeeevWWWKINVSGoITSZZhoFcYsmppFmEEEmXIIddIOmmFdmmmmmXvesOmmmEmXWgXseeeDKMM.',
  '..qqaDsJJJJJveDvJJJJJveeeDvJJWvTuVVGBdIFVLSqcYmppppOEEEmpFdppIOEEmdmmmmmOOmssmXXXXXXXXXsaaarKMM.',
  '..uuaevDJJJJsDDDDJJJJveeesJWWWWTukVVSqddITdFCmomEpFEOEmEEdmmdFmmmOXmmmOOOmKsdXmmmXEEEEEoaajrqMM.',
  '..uuaeDsDJDseeeeveJJsDeevWWWWWJTukVGGkMFTIddmpmEEEEdOOEEEdXmdsmmImmXmOOmdFKKmEmEEEEEEEsrrrrroMM.',
  '..uuareDvsvDeeeeevvsaeeesDvvWWWIqkkujGkKTTTTIOmEEEETEIEEEdmdmmmFmmmmmmmmIIEmXXmEEEEEEmarrrrroMM.',
  '..uuaDDDDDDDDeDDDDeeeeevvvsssXWduNNqNjNKIIIIdOFEmEdOEIEOOsmdmmmdmmmmmmmmdIEOXEEEEEEEXserrrrroTMv',
  '.eqqDDDDDDvvvDDaaaaDDeesKsvsKWWFqkquqNqoddIITTXKmWOOOFWOEmEEEEOOOmmmOmmOmmEOmOOEEEEEmvvaaoarouu.',
  '.euuvDDDvsFkNkNkkkkoveeDavvvsKoRNbVVVNNqIMMIMdIFXmOXmsmsmmOOOmOmmOOmmmOOmmXmmmmXEEEmDerrrrarFub.',
  '.euuvDDvenMNNNkNkkkNuvvvvvssssoRkkHiHHfoMMuMMMMMOOOvXKOOOOOOEOOOOOmOOOOOOOWOmmOEEEmoreereeeKqna.',
  '.euuvDveJauNNNNoNkNNoIdITITTTTuiHHHHiSfoFIIdIdIdIOEEEmIdEEEEEEEEEEmdIOEEEEWEEmOEEFoooerrrrauAAuo',
  '..uuvDvJJDNOggggggggQmFFddITTIqiiiHiHffNITITTTTTIIOEXmTdEEEEEEEEEEmIIEEEEEEEEEEmKoNkkvrrraFkbAM.',
  '..uuvDsJJJndOOdOcgOIIIFTTTITTTuiHffiiHfoIIIIIdTIIITImXIIEEEEEEEEEEmIdEEEEEEEEEXFokkkGorraITINAM.',
  '..uuvDveJDvFddTccQOIdddTTTTTTTMiiiiiiifkTTTTTTTTTIIIdsdIEEEgEEEEEEmIIEEEEEXEEmKNkVkkMjFIIITIIAM.',
  '.euuvDDvvsXImOTmOCCKTOdTTTTTTTFiiliiiiiGuMuMMMKquMMMMMdImEEEEEEEEEmIdgEEEmXmKuokVVGNFddTTTTTTNMv',
  '..uuDDDDDDXOOggQQcCgQgdTdTITTIFHiiHffiiHAAAAAAoAAbPAANTIvXXEEEEEEEmdImmmmXOubquHVGGMMAITTITTTMAs',
  '..uqaeeeeDvOIOgQQcgCQgITITITIIFiiifBBfVkAbbNbbuAAAAAAuIdJJWXEEEEEEmIImmFdITuqNukukjMAMTTTITTTTAq',
  '.equaDDeeeeqnIOgQOmOQgdTdTTTITqiiHHHiiikNbbbAAuAAAAAbnFFeJJJJJJJeDejGTKKKIIukukuNkqAAbIITITTTTA.',
  '..uuvDDerreouuIXggCCggdTITITTTuiVVHiliiHbbbAbbbAbbNAbNdIDJJJJJJJDKJSSTJJDIIoNNquNkdMAuTTTTTTTIAs',
  '..quvDDDDDDFKNIXOmmOmOsddddFdFqfVVVVVSSkkAAAAAAAAAAAAbKdDJJJJJDFFJJSSTJJeIIuukMjNuFMAkITTIdTTTAq',
  '..uuvDDDDDvFFFFOXCCgmFFITITIITFiliiilllfAAAAAAAAAbAAbbddeJJJDFITeJJSSTJJeTIqNqqquFFMANddIdTTTTAs',
  '..uuvDDDDDDKdddgCOOOOIITITIITIFiiiHiiiifAAbAnnnnouoDqFKdeJJsITTsJJJGGIJJeddqoFvKquFuboFIKdTTITAv',
  '..uuvDDDDDDKFFKQQgggXdIIITITdIFilikkRRknAbAANannDIvJFIdIesdTITdvJJJGSTJJDITFddFKMMuFuuTTIFTIdMAv',
  '..uuvDDDDDDKFKOQQQgQgKTTITFTIIdHiiiiiiHGAAAAAennDIvJFIFoKTTIdITDJJJSSdJJeIIQQQQgjttUUSJsITTTTMAe',
  '..qqvDDDDDDFFdmggggggOIITTdIIddilllillifAAAAAannWIvJFFsddKFKdsFKKKsSSMeJeITgQQQgVhtttUJJITTTTMbJ',
  '..oqvDsvKKFsosOKjoOOqjFccOCCmFIilllllliHbAuTTvnnWIvJFIsIqIsIsdsdsdsSSMeJeIIXgggXSttttUJJTTIITTG.',
  '..qusDFdTITqUjYcUBcYjUKYcgQQCCdiiiiiHHHHbAATTsnaWFDJsdoqqooossqoKFeSSMeJJTTgQQQgNtttttJJTTTITFe.',
  '..quoDITTTTqjoqqBBqoaaoqFCQQCgIlllllllliAAATdvnnWFJJsTvsKoqdsKssIsDSGFJJJdICQQQmtZhhhLsvddTdTK..',
  '..quovTTTTIdYKttmmttsXkiRXCgCgTlllllllliAAATDnnnnvJJvdDFDqFKvKmKIdDSGvJJJTIgQQQguhhhhhhVIMFFds..',
  '..uuosIIddFFFojjSSjojSkOOvCXCgIlllllilliAAAKnnnnnDJJvTeDvaFoaaaFqdeSkJeeJKTCCYYCOVhhhhhNIMITKD..',
  '..quqsKJJJJsijEXZhcYVhVYYvDsggTlllliiliibAusnnnnnvJJvTaaqrqojjaIKseSaJJJJJvQQQQgEdhhhhhMdMTTv...',
  '.JqMqvFJJJJvkovvSjjjjkoqqoeDCgdilllflllluAuonnnnnsJJvIraoooajjuddWeSeJJJJJJXEEEEEmLhhhhMTIIK....',
  '.JquqvdJJJJscKtUmmBtoYOkkoaasgTfililllliuMuFnnbnnFJJsTroooooaqFJJJeGeJJJJJJWEEEEEmVhhhhMFFF.....',
  '..quqvdJJJJsYKUUmXBUscOkVoajsgTiilllllliuAuTannnnIDesdoaFFqaFIsWWJeSDJJJJJJJEEEEEXVhhhlTIIF.....',
  '..quNjFJJJJoLVKqVVjojUBCmsaoggTiilllllliNNqdvnnnndsJsIFaaavFFKsWWWefoJJJJJJDEECCCOLhhhVIIIoq....',
  '..quVhFJJJJjhSOcStqOStUOOKoqKXdlllllllllNAMIKnnnnNGGuIFKqqFsaoKJWWefGDJJJJJWEEEEEuhhhhVTIIuos...',
  '..quVhFJJJJokjqFSSNqjSVukGNNNsdlllRuuuuuoquuqNNNNNNNFIFaaaaaaaIJJJefGoJJJJJXEEEEILhhhhbTTIKoNv..',
  '..qMVhdJJJJsYKttKOjtqqkGGrrrrvFNuuFcccddouuuuuqdFTITTIKaaaaaaadKssokjoosvoKFOFFFNjkbbbMMdaaajq..',
  '..quVhFJJJJKYKtLdOKukHGGGGosDvdKdddcccOcfllllRqdIIddTKKFFFKFKFKddddIFFddIIIIddFIIdFIMddFvaqqjNe.',
  '..quVhFJJJJKOKsOgCQKGGGGGkKWJJKkkkkIccccflllRFFFKTTdDJJJJJJJJJJJJJJJsssKFddTddKKsssKKKFvqvqNNN..',
  '..quVhFvXggWgQQQQQgOGGGNMIWWJJdGkkNFccccHlliuFFqKdIeJJJJJJJJJJJJJJJJFarrrreDFeJJJJJJJDsvDqNuuj..',
  '..uuVhIXQQQWgQQQQCQgokMdOsWeJeqNNNNFccccfliNKKFFFdKJJJJJJJJJJJJJJJJJIaaaaaasJJJJJJJJJeDKoquqqu..',
  '..quVLmgQQQWQQQQQQCCdIccIWWeJJeqNNNdccccillqFFFFqFDJJJJJJJJJJJJJJJJedDaaaaavJJJJJJJJJeeqqquoqs..',
  '..quLhXgQQQggQQQgcIOccYcKWWWJervNGkTccccHllqsFFFFFDJJJJJJJJJJJJJJJJDFaaaaaavJJJJJJJJJDdqqoos....',
  '..qqLhXgQQQggQgcIccOOccKjUUUJJJJsFMdccccHlPTIKsoqdvJJJJJJJJJJJJJJJJsqjjaaaavJJJJJJJJDdK...J.....',
  '..quVZqgQQQXOTdcccYcOqBBjUUUJJJJejSjFcccHikdIITTFFFsKKKKKKKKKKKssvsFFqqqKKKKveJJJJvFIK..........',
  '..qoVZhKgmTdOccccCQOjBBBjUUUrJJeeqBGBdccHiNKqqFdIdvvsvvvvvvvvsssKvsIdIuuuuuqFIFddFIKe...........',
  '..qqVZZSqnnnNNuqmggmBBSBjUUUBUUUSorBroccfiuITdKqKFJJJJJJJJJJJJJJJJJFdqSSGGGGjGjovD..............',
  '..qqVZZSukRnbbnnKmEOGBBBjSSSBSSUjraBroccHioaoFdTdFJJJJJJJJJJJJJJeJJFIjSVkkkkkkVGr...............',
  '...qVZZLMbbbbbnnoFXXoBBBBNSUBUUjoBaraKccHijGjjjoIdJJJJJJJJJJJJJJJJJIIGVVSGSBGGGG................',
  '...qNZZtMnnnnnnnnomgmoBBBBkNojqjrBGaFOccHRjSGNoFFFJJJJJJJJJJJJJJJJeIdkGGGGjoqqqqD...............',
  '...qNZZhunnnnnnnRRNvgmForrBBrBGBaoqFFKKOroBBGaodKFddFFFFFFKFKFFKKFFFoGGVVNqarraojF..............',
  '..suNZZhuRPRRGkHRRHnXgCOdKoojoqFIOCgOmOcHNNjjNdIFIDvDvDDvvvvvvDvDvdTjVVSaqSBrraoooK.............',
  '..vuNZZLNRRRRRRRRGHfnggggEmFjjdCCQQQCOOOHNBGGGIIdIeJJJJJJJJJJJJJJJFIjVVNujjjraooooqD............',
  '..vqNZZLNRPPRfffHHRRRoggQQgqtUdQQQQQQOccHNfffkdIIdeJJJJJJJJJJJJJJeTKGGBqqquqqFMuIjqs............',
  '..ouNhZLkMRRRPPRRRRRRPsQQQQotLmQQQQQQCccHNGkuMddMFvJJJJJJJJJJJJJJsIoGHBFFFjqqKqbqjMF............',
  '..vuVhZLikMRRPRRHRRPRRNgQQQKtUFQQQQQQCccHoqMMAFIMMKJJJJJJJJJJJeJJKTaGVVKIdoIFdIFjNud............',
  '..vuVZZLLLSMoRRPRHRRHnkogQQKtSFgQQQQQCcckMMMAMdddMdJJJJJeJJJJeJJJddSHBBFqqoIKIdFjFsFK...........',
  '..vFVZZLiiLfNuqkVVVVkkHkCgQKtSIFQQQQQgcdRuMMMMFFFFdJJJJJJJJJJJJJvFKVHSGSUjqjUUUquvvdc...........',
  '...KNZZLiiiiiiNudqNSoHiksQQKtSIFmgQQQgccRuMMMMMqqqqqqoqDeeJJJJeJDTFGGGujUqdXBUqosWdcc...........',
  '...KpZZLiiiiiiiiudFFFjkkogQstLIdECgQQgccRuMMMMdjjjaFqqouMMMMMMuMMTIkVVuBUosvUBoKWdXdcF..........',
  '..sFpZZLHHHffHSfSFKqdNHfogEKtLIIXQgQQgcIluMuuAdajGaojBjjjojUjjjarqIuVVqooqqjBqqDFggOcc..........',
  '..vFNZZVIIMMMMMMuuqkNuHLqgEFtLTTmmQQQQcIlRuuMAMjjjaojqqjjjjjjjjjBjIuiVOKoqqjqsWOCgCccc..........',
  '..sdpZZjdFduMMMMAMqkNHkkoXEFtSIdOOmggXcclllRbuMaGGoaqooqBBBBUUUUUSITkkOcFqjqssmWggCOOYO.........',
  '..sdNZZNTTdIdIIITIFbGNGfkXXKUBdFOOOOCmcdlllllllRkGvqqaqqaBBUUUUUUUIINHOIFdKsKmWgggCOOYce........',
  '..vdpZZNTIuMttttUUSuRfkSfKgstBKSKKmmgXOdllllllllRooqaqqqqquupquuqqFTuHFddFssWWgggmCYYYY.........',
  '..vdpZhNIIuutttttttMbiikkNgqtUKtqOOCOXquillllllllioooqoqFTTddddIdIdITSMIFFKsmmXmCYYYYYYc........',
  '...KpZZNIduVtttttUtjulLLfNmqtLqtVOCCCKtSVPllilllllfGqajoooooajjjjSSddjdKXmXCXXCCCcccYYYcD.......',
  '....rtZuIdMStttUUUUjdRiiiiuqtLuttOCCCmtttVkiiiilllGUBBSjjjjjBBUBSBrsKqDDDDvsvsvaDDDvmcCY........',
  '......rFIKMttttttUSKjuRiiiVqtUuttjOCCmttttSoGGSHSVodqFFFFFFdFdFddFFojSGajaaDajjjjjjjaDKcm.......',
  '......JKImottttttUKUUqNHiifNtBqLtLOCCmtttttLkHSGBSqTdIddddIIIIIIIKaSSSjjjjjaojjjjjjjjjaKFJ......',
  '.......dIOvJrUtttjjttUufHkGkBUqtttqCOKUtttttVSVVSVFIdFdITTIITIIIIjjjjjajGjjajjSSSjjjjSSaKv......',
  '.......dIdJ...rBUKUtttSukVGHjSqtttUFMFUtttttUNHVVkIITITTITTTTITIqjjjjoooBBBBBBBaoaaBBaajs.......',
  '.......IOd......emBttttSuVVGkSqttttqSoNUtttttkSVVqdFIITIIIIIIddIvaaaoeeeoUtUUtjDjoaSBeajX.......',
  '.......dO.......eCcKBtttSuGGfNFHiikqUUUNHUBLLHkHRFFdddddddKITIITDDroeeeeejtUUjerGSajBDajs.......',
  '.......IT........CYYYOoStjNRGNqLlLNrBBLLkNSLLLkGGFIIFdIIIIITIIIFvDDveeeeeaUUUjaejSajBDaaK.......',
  '.......Fd........cYYYYYYKoKkRRNLLLkSfBfifHNVLiNkGFdddIddddFIIddaDDDseeeeeaUttjaejSajBDaDK.......',
  '......JII........cYYYYYYYYcsqkNNLLNMNGffLiHSjNNGbTjUUUUUUjIdIIIaGGGoeeeeDSUttjDDjjajBeavO.......',
  '......Jd.........IYYYYYYYYcOYOmKNLLLNMkfffVHVoNGbIqjjjjjSuTdTTdorrraKDDvjtUttjqDjjqqBeaDm.......',
  '......eT.........KYYYYYYYYOcOYYYOFVLSLMNSSVlHNkkbTSttUUUUIIAqTIsDeDKdjUUUtUtttuqqudqBDaDd.......',
  '......eT.........vcYYYYCYYOYYYYYYYCFNSLqMkfGaNkGRIStttttUTTbNIIFDDDddjttttUttttSSSNuUDaDF.......',
  '......DT..........dYYYYYYYOcYYYYYYYCOOqjSMurvkGGbTjtttUUjduPPMIdeDvIIqragXjUttttttVuUDaW........',
  '.......T..........DcYYYYYYCcccCYYYYCOOWWsoNMNVVGkTqUUUUUqIbPPAIdvDsdKvDsgWSUttttttVqUDjWI.......',
  '.......D...........scYYYYYYYYcICYYCXXWdmCYmqVGGHkIqUUUUBIIPPPPMIseFTsJvvgsSSSUUUUBjqBejX........',
  '....................KcYYYYYYYYYOcCOXXKmcYYs.eanRkIuUUUSNTMRPPlbIFDFIdJssgoUUUUUUSjjNjjoK........',
  '......................IcYYCYYYYYcTsXsmcYOv.....eaIdqjSSqIRPPPlRddDddIDssXUUSVjjVUUUUBUUq........',
  '.......................sdcCYYYCYYCcOOccse.......eIsFFFodIPPPPlludKIIIsssqVSUUUUBGaajrDWF........',
  '........................eDsKdOIccccdFse..........ddddFKduPPPlllHFKIIdoarUUUBBrraaDDDDDWF........',
  '...........................ee.JeJeeee...........DTFFdIIFoRPPlllluKvaoqqoBrraavdddFddddII........',
  '.................................ee.............sIdFFFddJeaRPillovvoraoaoovDvsdIdFKds.ee........',
  '...............vGKK.............Jee.............FFdddddK...JrnRGKDvqoaeovDDvFITIIIdTK...........',
  '...............uRddqUo.......vKKFFKs...........JdddFddds......JDvDsvsDvKsDDKTTITIdITs...........',
  '...............uRIdqUo.......sdddddK..........JDFIFdddFv.......veDKdJsdsmXmmITTTTIITs...........',
  '...............FRIIqSaJ.JJJJJXccYYdF..........JsIdddFId........vDDFvJWgggCgmITTITdIT............',
  '...............FRIIuUqCCCCCcTNNYYYIu..........JvdIdKdFF........vDDFsJgggEXgmTdTdTIIIF...........',
  '...............FRIIuSKQQQQQcTSfcYYMM...........sFKddIds........vDDddvggEgXXdTdTITIII............',
  '...............MPIIuSKQQQQQcTVBcYYIM...........FddIdId.........vvDdIsOggXmFIIdTIdIdI............',
  '..............KRiIIuSKQQQQQOIVBcYYcMe..........KdddddF.........JsDdFDIFKdFTITITITIITF...........',
  '..............MllIIuSKQQQQQOdSBYYYcAv..........KKdIdIF..........sDIvDdIdIdTITITdTIIIK...........',
  '.............DblidIuSsQQQQQOTkBYYCcAF..........KKIIIds.........DsDdDedFFTdIFddddIIddd...........',
  '.............DbliOdqjKCCCQQQQjtCYCFAq..........sFIIId.........DvsDKJedddIKIFIdTddFdFd...........',
  '..............qliOIujKmOQQQQQjtYYYIAu..........vFIIII........DvDDDKJeddIIddKTIIdddTId...........',
  '..............miiOIuSqOQQQQQQjtYYYNiNs.svvvWWKKsdFKFKWs.KvvvDDDDDDveeKIdTITFIIIFKFIId...........',
  '..............vFiOIuLqQQQQQQQjtYYYkiMTTddTdQQOIKdIKdOgTICYdIFDDnnnvIKIIdIdIdIITdFITFT...........',
  '.............eVKNOIuScQQQQQQCNUYYYkbTTTTITIQQOdXddFdOXcdCYcFDsvnnnodFIIITITIdIIddITF............',
  '.............aSjNNNoqmQQQQQQQcpYYYuKIITFsWWddgQOFdIdKFggIIOvDsvnnnndFIIITdTITIIIdIdF............',
  '............kkkVkkkksmQQQQQQQQTccIIFFFIdFWWdIggOdIIdIIggdTdqNsDnnnndKIIITIIITIdITITdI...........',
  '............kkVVVVVSFOgQQQQQQccYNVVVVNNkoOmCCmOOFIIdCgOcCCcuuDsnnssdsdddIdddOKdKqFqqK...........',
  '...........SLLLLLLVLFgOQQQQQCcYYVVVVVVVLBTICCOdFFdddCgTTYYCMNvqqoGSGFIYYYYYYYYYrrrrrI...........',
  '..........jSSSSLLLLLFYCTOCCcOYYYSSSHHSStBccmOOdjFFFKOmYYOmCInqnnnStfFIYYYYYYYYKSjrjjd...........',
  '.........jVVVVVVVVVkKKKqqFKOOYCCkSGkkSBSjCCIIOjSBqSjdKYYFIccNanbnftHqIYYYYYYYYoBrrBrF...........',
  '.........VVVVVVVVVVHkSVVVVVVkkkkjkkkkkjtBggdIKUSMddIFFccOImcuoGnnftfuIYYYYYYYYoSSjjjF...........',
  '........kkkkkkkkSSLLSSVVVVVVVVVVVVVVVVVVjIduqsuIIddOYCTTCYcddqaGnLtSKFYYYYYYYCBBBrrrM...........',
  '........LLLLLjkkkSLLHSVVVVVVSSVRVRViVjjjadqqskNIccdOYCIIYYcTdqaGnLtGFIYYYYYYYmUtSjaru...........',
  '.......RPllllRRliGGkkkkkkVVtLLLSLLLLLLLSSMusvqTOIOCcIdCYOdcCcFoaGfHMFdYYYYYYYKjjjoaBu...........',
  '......VbbVVVVVVVHkkkjVVVVSGSSSSSSSSSSLLSjcdvKcYcTdYYTIYYOTcccITFMuMTFIYYYYYYYqSBBrrrq...........',
  '.....GVNNNNkVVVVkSSVVSVVVVSGSkjkkjjGakjoaYYOdcccccTTccITOccIdOdTIITIFIYYYYYYOrBrrBBrq...........',
  '....ekVVVVVVVVVVSLLLLLLLLLLLLLLLLLLLVVVVjITYYcTcYcTIYYdIYYcIdccITITTKIYYYYYYsrBrjjjju...........',
  '...JjjkkVVVVVkkSSSSVSSSHSVVLVVVVLtttttttUquOKqqKoSjStUUtUUSpVjjjVSLLUdCYcYYcjVVjjjVSu...........',
  '...sMMMMMMMuuuuuuuuuuMuuquuuMMMMMMuuMMMMuMIIFIIIITTTMMMTMMMMTTTTuuuuqITTTTTTAAAAAAAMT...........',
  '..DTTTTTTTTTITTTTTTTTTTTITTTTTTTTIITTTTTITTITIdIdTTTTTITTTTTTTTTdTITIITTTTTMAAAAAAAuT...........',
  '..vKIddddIddFccccccIIIIIdITIIIIIIIIIIdKssKssvvvvvvvvvvDvvvvvvvssssvsvvsssvsvaaaaoooos...........',
  '............JJIIdIIddddMMMFTIdTIIIIIdse.........................................................',
  '..............KIMMIIIMMMMMTTMITTTTTTK...........................................................',
  '..............vMMMMITIIIIITTMTdMMMdK............................................................',
  '...............ITMMMMMMMMITTITIIIFs.............................................................',
  '...............sTTTIIdMMMITTITTTTK..............................................................',
  '...............DMIIIIIIITIITITddK...............................................................',
  '................FIIIITTIMMITITIKJ...............................................................',
  '................sIIIImObRPMTIIv.................................................................',
  '................eIIITdTuMAMTdv..................................................................',
  '.................dTdTITITTTTDJ..................................................................',
  '..................TIIIITTIFe....................................................................',
  '....................JJJJJe......................................................................',
];
const ST = '#d3cbbc';
const BR = '#3f5a50';

export default works(
  {
    id: 'girardi',
    name: 'Alexander-Girardi-Denkmal',
    place: 'Girardipark',
    artist: 'Otto Hofner',
    year: '1929',
    about: 'Alexander Girardi (1850–1918), actor and operetta star, stands smiling with his hat in his hand. The inscription thanks the “master of popular acting”.',
    x: -166.6,
    z: 587.5,
    facing: 315,
    photo: 'girardi',
    clear: 3,
    build: (s) => {
      s.nearTris = 60000;
      s.farTris = 8000;
      s.tone = ST;
      s.block([0, 0.2, 0], [1.7, 0.4, 1.27], ST);
      s.nearOnly(() => {
        s.block([0, 0.13, 0], [1.704, 0.008, 1.274], '#a79f90');
      });
      for (const [t, h, y, w] of [['DEM MEISTER VOLKSTVMLICHER SCHAVSPIELKVNST', 0.034, 0.343, 1.6], ['ALEXANDER GIRARDI', 0.047, 0.284, 0.815], ['1850–1918', 0.033, 0.23, 0.405], ['DAS DANKBARE WIEN', 0.037, 0.153, 0.73]] as Array<[string, number, number, number]>) letter(s, t, [0, y, 0.6355], h, w, '#aaa191', spaced(t, h, w, { face: 'sans', depth: 0.014 }));
      s.block([0, 0.49, 0], [1.13, 0.18, 0.7], ST);
      s.at({ pos: [0, 0.58, 0], scale: 1.4 }, () => {
        // rough slab the legs grow out of
        s.piece(() => {
          s.slab([0.0, 0.42, -0.18], [0.72, 0.84, 0.1], 0.006, { k: 0.01 });
          for (let i = 0; i < 90; i++) {
            const x = -0.33 + 0.66 * ((i * 0.618) % 1), y = 0.03 + 0.77 * ((i * 0.377) % 1);
            s.ell([x, y, -0.13], [0.045, 0.05, 0.014], { k: 0.02, rz: i * 37 });
          }
          for (let i = 0; i < 9; i++) s.limb([-0.1 + i * 0.028, 0.0, -0.1], [-0.05 + i * 0.016, 0.62 - 0.03 * (i % 3), -0.12], 0.035, 0.02, { k: 0.02 });
        }, 0.018);
        s.piece(() => {
          const j = human(s, {
            dress: 'breeches', hair: 'wavy', headScale: 1.08, girth: 1.0, age: 0.6, traits: { smile: 1, long: 1.08, jaw: 1.04, nose: 1.1, hollow: 0.4 }, head: { yaw: 14, pitch: 2, tilt: 2 },
            pelvis: [-0.02, 0.95, 0.03], side: -2, footL: [0.17, 0.08, 0.14], footR: [-0.15, 0.08, 0.06], toes: 16,
            handR: [-0.3, 0.77, 0.08], elbowR: [-0.25, 0, -1], fistR: true, handL: [0.02, 1.13, 0.27], elbowL: [1, -0.5, -0.1], palmL: { palm: [-0.2, -0.2, -1], dir: [-1, -0.45, 0.1], curl: 0.5 },
          });
          const H = onHead(j);
          const p = j.pelvis;
          // waistcoat with its buttons, points below the belt
          drape(s, [[0.4, 0.15, 0.125], [0.22, 0.165, 0.137], [0.08, 0.16, 0.135], [0.02, 0.165, 0.138]].map(([y, rx, rz], i) => Array.from({ length: 13 }, (_, k): V3 => { const a = ((k / 12) * 2 - 1) * 1.7; return add(p, [Math.sin(a) * rx, y - (i === 3 ? 0.05 * Math.max(0, 1 - Math.abs(Math.abs(a) - 0.3) * 2.4) : 0), Math.cos(a) * rz]); })), { folds: 5, amp: 0.004, thick: 0.022, top: 1 });
          for (let i = 0; i < 6; i++) s.ball(add(p, [-0.012, 0.36 - i * 0.055, 0.152 - (i < 1 ? 0.012 : 0)]), 0.011, { k: 0.002 });
          for (const q of [-1, 1]) s.sheet([[add(p, [q * 0.04, 0.47, 0.1]), add(p, [q * 0.09, 0.47, 0.08])], [add(p, [q * 0.03, 0.42, 0.135]), add(p, [q * 0.1, 0.4, 0.12])], [add(p, [q * 0.005, 0.35, 0.15]), add(p, [q * 0.035, 0.36, 0.15])]], 0.012, { k: 0.004 });
          // jacket hanging open to the thigh
          drape(s, ([[0.5, 0.15, 0.1, 0.55], [0.36, 0.175, 0.145, 0.62], [0.16, 0.175, 0.15, 0.78], [-0.02, 0.195, 0.165, 0.8], [-0.29, 0.225, 0.19, 0.78]] as number[][]).map(([y, rx, rz, a0]) => Array.from({ length: 15 }, (_, k): V3 => { const a = a0 + (k / 14) * (2 * Math.PI - 2 * a0); return add(p, [Math.sin(a) * rx, y, Math.cos(a) * rz]); })), { folds: 9, amp: 0.014, thick: 0.026, top: 0.3, fall: 0.5, hem: 0.004, seed: 2 });
          for (const q of [-1, 1] as const) arm(s, j, q, 0.053);
          // collar and lapels
          s.sheet([0.0, 1].map((v) => Array.from({ length: 13 }, (_, k): V3 => { const a = 0.75 + (k / 12) * (2 * Math.PI - 1.5); const r = 0.078 + 0.034 * v; return add(j.neck, [Math.sin(a) * r, 0.045 - 0.055 * v - 0.03 * Math.max(0, Math.cos(a)), Math.cos(a) * r * 0.95]); })), 0.022, { k: 0.004 });
          for (const q of [-1, 1]) {
            s.sheet([[add(p, [q * 0.075, 0.5, 0.095]), add(p, [q * 0.155, 0.47, 0.085])], [add(p, [q * 0.085, 0.42, 0.135]), add(p, [q * 0.18, 0.41, 0.118])], [add(p, [q * 0.1, 0.3, 0.15]), add(p, [q * 0.165, 0.32, 0.138])], [add(p, [q * 0.128, 0.18, 0.135]), add(p, [q * 0.14, 0.18, 0.132])]], 0.02, { k: 0.004 });
            s.slab(add(p, [q * 0.185, -0.03, 0.11]), [0.09, 0.03, 0.02], 0.004, { k: 0.004, ry: q * 50 });
          }
          // cravat in soft folds
          s.ring(add(j.neck, [0, 0.03, 0.008]), 0.062, 0.022, [0, 1, 0.12], { k: 0.01 });
          s.ell(add(j.neck, [0, 0.0, 0.082]), [0.024, 0.02, 0.018], { k: 0.004 });
          for (const [x, l] of [[-0.02, 0.1], [0.014, 0.13], [0.03, 0.08]]) s.tube([add(j.neck, [x * 0.4, -0.005, 0.085]), add(j.neck, [x, -l * 0.6, 0.102]), add(j.neck, [x * 1.4, -l, 0.105])], [0.012, 0.022, 0.018], { k: 0.005 });
          // boxy tool with an upright handle under the left arm
          const b = add(p, [0.16, 0.21, 0.165]);
          s.slab(b, [0.09, 0.055, 0.07], 0.004, { k: 0.004, rz: 4 }); s.slab(add(b, [-0.012, 0.075, 0]), [0.028, 0.11, 0.03], 0.004, { k: 0.004, rz: -6 });
          // stick showing below the left hand
          s.limb(add(j.gripL, [0.0, -0.09, 0.0]), add(j.gripL, [0.015, 0.0, 0]), 0.013, 0.013, { k: 0.004 });
          // stockings gathered under the knee, buckled shoes
          for (const [K, F] of [[j.kneeL, j.footL], [j.kneeR, j.footR]]) { s.ring(lerp(K, F, 0.14), 0.058, 0.011, norm(sub(K, F)), { k: 0.006 }); s.slab(add(F, [0, 0.0, 0.085]), [0.05, 0.02, 0.03], 0.004, { k: 0.004, rx: 30 }); }
          // hat hanging from the right hand, its crown outward
          const h = add(j.handR, [-0.035, -0.16, 0.03]);
          s.drum(add(h, [0.03, 0, 0]), add(h, [0.045, 0, 0]), 0.135, { k: 0.006 }); s.ring(add(h, [0.036, 0, 0]), 0.132, 0.014, [1, 0.05, 0], { k: 0.006 });
          s.limb(add(h, [0.03, 0, 0]), add(h, [-0.065, 0.0, 0]), 0.088, 0.078, { k: 0.01 });
          // hair waved back from the forehead
          for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.018; s.tube([H(x, 0.085, 0.068), H(x * 1.15 + 0.008, 0.108, 0.045), H(x * 1.3, 0.112, 0.0), H(x * 1.3, 0.095, -0.05)], [0.007, 0.013, 0.013, 0.009], { k: 0.006 }); }
        }, 0.0165);
      });
    },
  },
  {
    id: 'zamenhof',
    name: 'Ludwig-Zamenhof-Büste',
    place: 'Karlsplatz',
    artist: 'Josef Müller-Weidler',
    year: '1958',
    about: 'Bronze bust of the oculist Ludwig Zamenhof, creator of the international language Esperanto.',
    x: -198.8,
    z: 594.0,
    facing: 25,
    photo: 'zamenhof',
    clear: 2.5,
    close: [1.25, 2.6],
    build: (s) => {
      s.nearTris = 40000;
      s.farTris = 5000;
      s.block([0, 0.73, 0], [0.37, 1.46, 0.29], '#cfcabd');
      inscribe(s, [['Dr. Ludwig Zamenhof', 0.023, 1.405, -0.33], ['aŭtoro de la', 0.023, 1.355], ['internacia lingvo', 0.023, 1.305], ['ESPERANTO', 0.034, 1.25], ['Esperanto - Museum', 0.023, 1.0], ['Wien - Hofburg', 0.023, 0.955]], 0.1465, '#4a4741', { face: 'sans' });
      // the word once more down the side
      s.at({ ry: 90 }, () => [...'ESPERANTO'].forEach((c, i) => letter(s, c, [0, 1.41 - i * 0.076, 0.1865], 0.052, undefined, '#4a4741', { face: 'sans' })));
      s.tone = BR;
      s.at({ pos: [0, 0.08, -0.01], scale: 1.0 }, () => s.piece(() => {
        const j = human(s, { dress: 'coat', hair: 'balding', beard: 'full', headScale: 1.12, age: 0.7, traits: { long: 1.04, brow: 1.05 }, head: { pitch: 1 }, handL: [0.24, 0.86, 0], handR: [-0.24, 0.86, 0], elbowL: [0.1, 0, -1], elbowR: [-0.1, 0, -1] });
        const H = onHead(j), n = j.neck;
        s.limb(add(n, [-0.17, -0.1, -0.01]), add(n, [0.17, -0.1, -0.01]), 0.075, 0.075, { k: 0.04 });
        s.ell(add(n, [0, -0.2, -0.01]), [0.2, 0.2, 0.12], { k: 0.04 });
        for (const q of [-1, 1]) s.slab([q * 1.16, 1.4, 0], [2, 3, 3], 0.02, { cut: true, k: 0.01 });
        s.slab([0, 1.4, -1.11], [3, 3, 2], 0.01, { cut: true, k: 0.01 });
        // turned-down collar, lapels over a waistcoat
        s.sheet([0, 1].map((v) => Array.from({ length: 13 }, (_, k): V3 => { const a = 0.6 + (k / 12) * (2 * Math.PI - 1.2), r = 0.076 + 0.036 * v; return add(n, [Math.sin(a) * r, 0.045 - 0.06 * v - 0.03 * Math.max(0, Math.cos(a)), Math.cos(a) * r]); })), 0.02, { k: 0.004 });
        for (const q of [-1, 1]) {
          const on = (x: number, y: number) => cling(s, add(n, [q * x, y, 0.18]), 0.008);
          s.sheet([[on(0.06, -0.02), on(0.09, -0.02), on(0.12, -0.03)], [on(0.045, -0.06), on(0.09, -0.06), on(0.15, -0.055)], [on(0.02, -0.12), on(0.06, -0.12), on(0.09, -0.12)], [on(0.004, -0.17), on(0.03, -0.17), on(0.05, -0.17)]], 0.02, { k: 0.003 });
        }
        s.slab([0, 0.38, 0], [3, 2, 3], 0.004, { cut: true, k: 0.004 });
        s.ell(add(n, [0, -0.012, 0.075]), [0.026, 0.016, 0.014], { k: 0.004 });
        for (const q of [-1, 1]) s.ell(add(n, [q * 0.034, -0.008, 0.07]), [0.024, 0.016, 0.01], { k: 0.004, rz: q * 12 });
        // spectacles
        for (const q of [-1, 1]) {
          s.ring(H(q * 0.036, 0.0, 0.098), 0.0185, 0.0036, sub(H(q * 0.1, 0, 1), H(0, 0, 0)), { k: 0.001 });
          s.tube([H(q * 0.054, 0.002, 0.094), H(q * 0.073, 0.005, 0.06), H(q * 0.082, 0.006, 0)], 0.0036, { k: 0.001 });
        }
        s.tube([H(-0.018, 0.002, 0.1), H(0, 0.006, 0.106), H(0.018, 0.002, 0.1)], 0.0036, { k: 0.001 });
      }, 0.0125));
    },
  },
  {
    id: 'mosaik-hafnersteig',
    name: 'Mosaic at Hafnersteig 3',
    place: 'Hafnersteig 3',
    artist: 'Paul Meissner',
    year: '1955',
    about: 'Mosaic on a blank house wall: a harlequin, drinkers and diners stacked in one tall column.',
    x: 532.32,
    z: -592.88,
    y: 8,
    facing: 285.7,
    photo: 'mosaik-hafnersteig',
    wall: 'context-1003',
    build: (s) => {
      s.nearTris = 4000;
      s.farTris = 400;
      const W = 2.8, c = W / TILES[0].length, H = c * TILES.length;
      s.tone = '#d8d6cf';
      s.piece(() => s.slab([0, H / 2, 0.03], [W * 0.5, H * 0.8, 0.02], 0.004), 0.05);
      /** tiles of n x n cells, runs of one colour joined */
      const lay = (n: number, z: number) => {
        for (let j = 0; j < TILES.length; j += n) {
          const row: string[] = [];
          for (let i = 0; i < TILES[0].length; i += n) {
            const k = new Map<string, number>();
            for (let b = j; b < Math.min(TILES.length, j + n); b++) for (const ch of TILES[b].slice(i, i + n)) k.set(ch, (k.get(ch) ?? 0) + 1);
            row.push([...k].sort((p, q) => q[1] - p[1])[0][0]);
          }
          for (let i = 0, e = 0; i < row.length; i = e) {
            for (e = i + 1; e < row.length && row[e] === row[i]; e++);
            if (row[i] === '.') continue;
            const [x0, x1, y0, y1] = [i * n * c - W / 2, Math.min(W, e * n * c) - W / 2, Math.max(0, H - (j + n) * c), H - j * c];
            const P = (x: number, y: number): V3 => s['P']([x, y, z]);
            s['quad'](P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1), PAL[row[i].charCodeAt(0) < 91 ? row[i].charCodeAt(0) - 65 : row[i].charCodeAt(0) - 71]);
          }
        }
      };
      lay(4, 0.07);
      s.nearOnly(() => lay(1, 0.085));
    },
  },
);
