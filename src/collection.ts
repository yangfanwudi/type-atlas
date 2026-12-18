import story from './story.json'
export const labs=['','雕版印刷','活字印刷','彩色石版','包豪斯','瑞士网格','留白与主体','重复线条','数字字体']
export const regions=['亚洲','欧洲','北美洲','南美洲','非洲','大洋洲']
export type City={id:number,city:string,en:string,year:number,date:string,lat:number,lng:number,region:string,style:string,work:string,artist:string,source:string,story:string,lesson:string,lab:number,example:string,links:number[],chapter:number}
const moa=(id:number)=>'https://www.moma.org/collection/works/'+id
const wiki=(name:string)=>'https://en.wikipedia.org/wiki/'+name
const find=(term:string)=>'https://www.google.com/search?q='+encodeURIComponent(term)
const cities:City[]=[]
function add(n:number,area:number,style:string,work:string,artist:string,source:string,body:string,lesson:string,lab:number,example:string,links:number[],coords?:[string,string,number,number,number],date?:string){
 const [city,en,year,lat,lng]=coords||[story[n][0],story[n][2],...story[n].slice(3,6)] as [string,string,number,number,number]
 cities.push({id:n,city,en,year,lat,lng,date:date||String(year),style,region:regions[area],work,artist,source,story:body,lesson,lab,example,links,chapter:n<=8?n:0})
}
add(1,0,'雕版印刷','《金刚经》敦煌卷','王玠敬造 · 刻工未详',wiki('Diamond_Sutra#Dunhuang_block_print'),
'展开长卷，先遇见正在说法的佛陀和听众。再往左，密密的经文排成竖列。卷末的题记留下了咸通九年四月十五日和敬造者王玠的名字。千年以后，这卷印本在莫高窟藏经洞重见天日。这里标注的是发现地，印制地点尚不确定。',
'沿着右侧读完一列，再向左移。图像把读者带进故事，竖列、栏线和空隙则控制了展开长卷的速度。',1,'般若波羅蜜',[9,10])
add(2,1,'金属活字','《古腾堡圣经》','约翰内斯·古腾堡及其工坊','https://www.hrc.utexas.edu/gutenberg-bible/',
'这本印刷书在努力接近手抄本。美因茨的工匠用不同宽度的字模、连字与缩写排出紧密的双栏，印完以后，彩色首字母和装饰还可以由人手补绘。今天人们也以多数书页的行数称它为四十二行圣经。',
'眯起眼睛看两栏字。控制空隙能让字面呈现均匀的灰度。挪动一个字，看看原来紧密的节奏在哪里断开。',2,'Biblia Latina',[9,13],undefined,'约 1455')
add(3,1,'彩色石版海报','《红磨坊舞会》','朱尔·谢雷 · Jules Chéret','https://www.vam.ac.uk/articles/a-short-history-of-the-poster',
'1889 年，巴黎的街头有了一处新的娱乐场所。谢雷为红磨坊舞会做的海报要和商店招牌、行人和马车争夺目光。大面积的套色把人物从街景中托出来，名称与舞姿一起成为远处就能辨认的信号。',
'把视线从脚步移到鲜亮的大字。图形制造动势，字重负责远读。试着让舞者偏向一边，再看标题是否还能站稳。',3,'MOULIN ROUGE',[10,21])
add(4,1,'包豪斯','《国立包豪斯展览海报》','约斯特·施密特 · Joost Schmidt',moa(6235),
'1923 年，魏玛的包豪斯学校向公众展示教学实践。施密特设计的海报把头像、展览名称与日期组织在一条倾斜的轴线上。圆与直线既能让人读出一张脸，也能把文字引向画面另一端。',
'观察字的方向、形的重量和留白。转动标题所在的轴线，再拖动红圆，比较两个视觉中心怎样彼此牵引。',4,'BAUHAUS',[15,16])
add(5,1,'瑞士国际主义','《Musica Viva》','约瑟夫·穆勒-布罗克曼',moa(4885),
'音乐会的海报必须同时回答两件事。音乐听起来怎样？观众何时到场？在穆勒-布罗克曼的实践里，几何图形传递节奏，文字的位置帮助观众迅速找到演出信息。两种秩序可以共用同一张纸。',
'打开实验网格，试着让标题、日期和地点共享几条垂直基线，再关掉网格。十二列是这里的教学选择，不代表原作的实际列数。',5,'musica viva',[4,17])
add(6,0,'日本现代设计','《Tokyo 1964》','龟仓雄策 · Yusaku Kamekura',moa(8780),
'海报上写着 1964，博物馆却把它标在 1962 年。奥运的形象要提前走出举办城市。龟仓雄策用起跑瞬间的运动摄影和精练的标题，让观众在读到日期之前，先感受到冲出去的力量。',
'原作采用摄影。这里以原创剪影代替照片，观察人物朝向的一侧留出空间以后，静止的画面怎样暗示下一秒。',6,'TOKYO 1964',[7,24])
add(7,2,'视觉识别系统','《Mexico 68》','爱德华多·特拉萨斯、兰斯·怀曼',moa(5545),
'1968 年奥运会开幕前一年，设计团队已经把城市的字母和年份连在了一起。沿着轮廓向外延伸的平行线，能在一张小票和一整面墙上被认出来。这里选取的是 MoMA 著录的 1967 年作品。',
'改变线条的宽度和重复次数。近看时眼睛追踪单根线，退后一步，线又会汇成重复的明暗色块。',7,'MEXICO 68',[6,18])
add(8,2,'屏幕字体','Macintosh · Chicago 系统字','苏珊·凯尔 · Susan Kare',wiki('Chicago_(typeface)'),
'初代 Macintosh 上市时，黑白屏幕留给一个字母的方格很少。苏珊·凯尔的 Chicago 字体出现在菜单与系统信息里。字形的转角、内白和开口，都要在有限的像素里作决定。',
'把字放大到看清每个方格。再降低网格尺寸，留意内部的白色空间何时连起来、何时消失。',8,'Chicago',[17,14])
add(9,0,'高丽金属活字','《直指》下卷','白云景闲编 · 兴德寺刊印',wiki('Jikji'),
'1377 年，清州兴德寺以金属活字印制了一部禅宗文献。今天留存的下卷收藏于法国国家图书馆。字的位置偶有轻微偏差，这些小小的痕迹也成为理解排印过程的线索。',
'将竖排的栏距拉开。字与字之间的微小差异在稀疏和密集的版面里会显得很不一样。',1,'直指心體要節',[1,2],['清州','CHEONGJU',1377,36.64,127.49])
add(10,0,'月份牌与画报','《良友》画报创刊号','伍联德主编 · 胡蝶为封面人物',wiki('The_Young_Companion'),
'上海街头的月份牌让观众熟悉了人物画、商品名和日历的组合。1926 年亮相的《良友》把明星照片和醒目的刊名放在封面上。图像带来新鲜感，稳定的刊头帮助读者认出下一期。',
'用人物形象模拟封面。调整人物和刊头之间的距离，看图像是托起标题还是抢走了它的空间。',3,'良友畫報',[3,6],['上海','SHANGHAI',1926,31.23,121.47])
add(11,0,'报刊排印','《希基孟加拉公报》','詹姆斯·奥古斯都·希基',wiki('Hicky%27s_Bengal_Gazette'),
'1780 年在加尔各答出版的这份英文周报，使用狭长栏版容纳公告、新闻与广告。读者靠栏线和标题在有限的纸张上寻找感兴趣的消息。',
'缩窄正文栏，看看换行对阅读节奏的影响。把报头中的一个字移开，观察它怎样影响一整行的平衡。',2,'Bengal Gazette',[2,22],['加尔各答','KOLKATA',1780,22.57,88.36])
add(12,0,'伊朗电影海报','《何处是我朋友的家？》','阿巴斯·基亚罗斯塔米导演 · 海报署名待考',wiki('Where_Is_the_Friend%27s_House%3F'),
'影片讲述一个孩子寻找同学住处的路程。不同地区的发行海报有不同标题和构图。这里以德黑兰的儿童青少年智育协会及其电影实践为线索，选用影片上映年份，讨论单个人物与大片环境的关系。',
'试着把一个小小的身影放到空旷的空间里。即使不给出目的地，画面也能让观众想象他还要走多远。',6,'远方的家',[6,18],['德黑兰','TEHRAN',1987,35.69,51.39])
add(13,1,'人文主义斜体','维吉尔作品袖珍本','阿尔杜斯·马努提乌斯、弗朗切斯科·格里福',wiki('Aldine_Press'),
'1501 年，威尼斯的阿尔杜斯印刷所推出小开本维吉尔作品。格里福雕制的斜体借鉴人文主义者的手写字，窄长字形适合小页面，书也更方便随身携带。',
'一页能放下多少文字，和字宽、字距、栏宽都有关系。拖动单字，比较集中与疏朗的字面。',2,'Vergilius',[2,11],['威尼斯','VENICE',1501,45.44,12.34])
add(14,1,'公共交通字体','Johnston 地铁字体','爱德华·约翰斯顿',wiki('Johnston_(typeface)'),
'1916 年，伦敦交通系统开始用统一的无衬线字。站名长短不同，标识又要在走动中被看清。相似的字重和稳定的外形使原本分散的车站有了共同声音。',
'试着压缩字面和空隙。保留清楚的字母开口和一致的节奏，能帮助远处的乘客更快认出站名。',5,'Underground',[17,8],['伦敦','LONDON',1916,51.51,-.13])
add(15,1,'风格派','《De Stijl》创刊号','特奥·范杜斯堡主编 · 维尔莫斯·胡萨尔封面设计',wiki('De_Stijl'),
'1917 年在莱顿创办的《风格》杂志把建筑、绘画与日常设计放在一起讨论。首期封面上，笔直的黑块与留白也能组成具有辨识度的刊头。',
'把轴线调到接近水平，让矩形和文字互相咬合。留白也有形状。',4,'DE STIJL',[4,5],['莱顿','LEIDEN',1917,52.16,4.49])
add(16,1,'构成主义','《书籍！》出版宣传海报','亚历山大·罗德琴科',find('Rodchenko Books Lengiz 1924 poster museum'),
'在为国营出版社所作的宣传中，莉莉娅·布里克的照片和放射状的文字拼贴在一起。她把手拢在嘴边，一个三角形把喊声变成了可以看见的方向。',
'将标题旋转到斜线方向。现在文字既承担阅读功能，又像一支指向目标的箭头。',4,'КНИГИ',[4,15],['莫斯科','MOSCOW',1924,55.75,37.62])
add(17,2,'交通信息设计','纽约地铁线路图','马西莫·维涅里及团队',wiki('New_York_City_Subway_map'),
'1972 年推出的线路图把复杂路径整理成少数方向的直线。它牺牲了一些地面距离的准确性，换来更易追踪的线条，也引起乘客对图面与实地差异的讨论。',
'用重复线条代替轨道。改变线与线的间距，观察几条线路什么时候变得难以分辨。',7,'NEW YORK',[14,7],['纽约','NEW YORK',1972,40.71,-74.01])
add(18,2,'古巴丝网印刷','《露西娅》电影海报','劳尔·马丁内斯 · Raúl Martínez',find('Raúl Martínez Lucía poster ICAIC Cuba 1968'),
'哈瓦那的古巴电影艺术与工业研究所把电影宣传交给平面设计师。在《露西娅》的海报中，鲜明的色彩和反复出现的人脸让三段人物故事有了共同的视觉节奏。',
'用重复的轮廓代替写实剧照。保留轮廓，切换色组，比较画面的情绪。',7,'LUCÍA',[12,3],['哈瓦那','HAVANA',1968,23.11,-82.37])
add(19,3,'具体诗','《LUXO / LIXO》','奥古斯托·德·坎波斯',find('Augusto de Campos LUXO LIXO 1965 concrete poetry'),
'在圣保罗的具体诗实验中，词的排列本身也能表达意思。诗人让表示奢华的小字拼成另一个表示垃圾的大词。远看和近读，两个层级讲出了不同的意思。',
'把小字看成像素，调整方格尺寸。字形从图案中显现的距离会随之改变。',8,'LUXO LIXO',[20,8],['圣保罗','SÃO PAULO',1965,-23.55,-46.63])
add(20,3,'现代出版设计','《Martín Fierro》第二时期创刊号','埃瓦尔·门德斯主编',wiki('Mart%C3%ADn_Fierro_(magazine)'),
'1924 年重新出发的先锋杂志将文学、漫画、宣言和艺术评论放进同一份刊物。标题与分栏帮读者从争论跳到插画，再回到正文。',
'改变栏数和标题对齐，看看一页上能容纳多少条互不干扰的阅读路径。',5,'Martín Fierro',[19,11],['布宜诺斯艾利斯','BUENOS AIRES',1924,-34.6,-58.38])
add(21,4,'阿拉伯文印刷','《新月》杂志创刊号','朱尔吉·宰丹主编',wiki('Al-Hilal_(magazine)'),
'1892 年开罗创办的《新月》长期刊登科学、文学和历史文章。阿拉伯文从右向左书写，连接的字母在词内有不同形态。刊头与内文的差别提醒我们，文字系统本身也会影响版式。',
'将标题切换为右对齐。注意起读边缘发生的变化，阿拉伯文字母在标题里仍要连写。',5,'الهلال',[11,12],['开罗','CAIRO',1892,30.04,31.24])
add(22,4,'唱片封面插画','《Yellow Fever》封套','莱米·加里奥克武 · Lemi Ghariokwu',find('Lemi Ghariokwu Yellow Fever album cover Lagos 1976'),
'在拉各斯，莱米为费拉·库蒂设计的唱片封面塞进了漫画、街头标语和手写字。唱片封套同时也是可以带回家的视觉评论。观众先读大标题，再靠近寻找局部细节。',
'缩小主图，观察色块与标题如何重新分配注意力。试着只用两种强调色安排层次。',3,'LAGOS',[3,18],['拉各斯','LAGOS',1976,6.52,3.38])
add(23,5,'体育海报','墨尔本奥运会官方海报','理查德·贝克 · Richard Beck',find('Richard Beck Melbourne 1956 Olympic poster museum'),
'墨尔本的官方海报用近似折页的形象暗示一封向世界发出的邀请。明暗平面代替写实场景，纸张同时成了信息载体和画面主角。',
'用色块移位模拟前后层次。再调整角度，让纸面上的元素产生立体的错觉。',4,'MELBOURNE',[6,24],['墨尔本','MELBOURNE',1956,-37.81,144.96])
add(24,5,'体育图形系统','悉尼奥运会运动图标','悉尼奥组委设计团队',find('Sydney 2000 sports pictograms boomerang Olympic Museum'),
'悉尼奥运会的运动图标用回旋镖形的弧线组织身体与四肢。设计师需要画出几十种不同动作，又要让它们看起来属于同一组标识。年份采用赛事举办年。',
'尝试改变主体占比与移动方向。图形缩小时，清晰的动作轮廓比内部细节更容易被保留。',6,'SYDNEY 2000',[23,6],['悉尼','SYDNEY',2000,-33.87,151.21])
import routes from './routes.json'
for(const [i,r] of routes.entries()){
 const [zh,en,y,lat,lng,area,style,work,author,link,body,lesson,example,lab,l1,l2]=r as [string,string,number,number,number,number,string,string,string,string,string,string,string,number,number,number]
 add(i+25,area,style,work,author,wiki(link),body,lesson,lab,example,[l1,l2],[zh,en,y,lat,lng],i+25===46?'2010 年代初':undefined)
}
export {cities}
export const stops=cities.slice(0,8)
export const byId=(n:number)=>cities[n-1]
export const tone=['','#f7b870','#f5b86f','#f2aa76','#ff8b64','#98d6da','#ffb780','#efa4aa','#a1c4ff']
export const initial=(city:City)=>({city:city.id,year:city.year,en:city.en,defaultText:city.example,text:city.example,a:city.chapter?50:30+city.id*19%52,b:city.chapter?50:25+city.id*9%46,d:city.id===21?100:city.id===15?70:50,dx:0,dy:0,index:0,scheme:city.chapter?0:city.id%4,grid:false})

