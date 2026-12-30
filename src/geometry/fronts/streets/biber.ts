import { gather } from './viertelKit';
import * as eins from './biberEins';
import * as drei from './biberDrei';
import * as vier from './biberVier';
import * as sieben from './biberSieben';
import * as acht from './biberAcht';
import * as fuenf from './biberFuenf';
import * as neun from './biberNeun';
import * as zehn from './biberZehn';
import * as elf from './biberElf';
import * as zwoelf from './biberZwoelf';
import * as billa from './biberBilla';
import * as coch from './biberCoch';
import * as gelb from './biberGelb';
import * as saeulen from './biberSaeulen';
import * as kai from './biberKai';
import * as xpedit from './biberXpedit';
import * as kopf from './biberKopf';
import * as giebel from './biberGiebel';
import * as grau from './biberGrau';
import * as zwilling from './biberZwilling';
import * as simonis from './biberSimonis';
import * as kardos from './biberKardos';
import * as vasen from './biberVasen';
import * as ranner from './biberRanner';
import * as auwinkel from './biberAuwinkel';

/** The streets round Biberstraße, Dominikanerbastei and Wiesingerstraße; one file for every few houses. */
export const { fronts, pieces } = gather([...Object.values(eins), ...Object.values(drei), ...Object.values(vier), ...Object.values(fuenf), ...Object.values(sieben), ...Object.values(acht), ...Object.values(neun), ...Object.values(zehn), ...Object.values(elf), ...Object.values(zwoelf), ...Object.values(billa), ...Object.values(coch), ...Object.values(gelb), ...Object.values(saeulen), ...Object.values(kai), ...Object.values(xpedit), ...Object.values(kopf), ...Object.values(giebel), ...Object.values(grau), ...Object.values(zwilling), ...Object.values(simonis), ...Object.values(kardos), ...Object.values(vasen), ...Object.values(ranner), ...Object.values(auwinkel)]);
