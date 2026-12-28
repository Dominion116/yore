/* The words a family passcode is made from. They are short, everyday and hard to confuse aloud. */
const list = `
acorn almond amber anchor apple apron arch armchair arrow artist atlas attic autumn axle bakery balcony ballad bamboo banjo
barley barn barrel basil basin basket beach beacon beaker bean beaver bedside beetle bellow bench berry bicycle biscuit blanket blossom
bluebell boat bobbin bonfire bonnet book bottle boulder bouquet bracelet bramble branch brass bread breeze brick bridge broom brother brush
bubble bucket buckle bugle bumble bunting butter button cabbage cabin cactus cake camel camera campfire canal candle canoe canvas caravan
cardigan carpet carrot cart castle cedar cello chalk chapel cheese cherry chestnut chimney chorus cider cinema cinnamon circus clay cliff cloak
clock cloud clover cobble cocoa coconut coffee collar comet compass copper coral cottage cotton cousin cradle crane crayon cricket crochet crown
crumb crystal cuckoo cupboard curtain cushion cymbal daffodil dairy daisy dance dawn deckchair denim diary dolphin donkey doorbell dormouse dove
dragon drawer dresser drum duckling dumpling dune eagle easel echo elbow elm ember engine envelope evening fable falcon farm feather
fern ferry fiddle fig finch fireside flannel flask flint flute foghorn forest fountain fox freckle frost fudge furrow gable galaxy
gallery garden garland garlic gate gazebo geranium ginger glacier glove goblet goose gooseberry granite grape grass gravel guitar hammock hamper
harbour harp harvest hatbox hazel heather hedge heron hill hollow honey hopscotch hornet horse island ivory ivy jacket jam jasmine
jelly jigsaw journal jug juniper kayak kennel kettle kingfisher kitchen kite kitten knapsack ladder lagoon lamb lamp lantern larder lark
lavender leaf ledger lemon lettuce library lilac lily linen lobster locket lullaby lupin magnet magpie mallet mandolin mango mantel maple
marble marigold market marmalade meadow medal melody melon mending meteor milk mill mint mirror mitten moon mosaic moss moth mountain
mulberry mushroom music mustard napkin needle nest nettle notebook nutmeg oak oatmeal ocean olive onion orange orbit orchard orchid organ
otter oven owl oyster paddle painter palette pancake pansy pantry paper parade parasol parcel parsley parsnip pasture pavement peach peacock
peanut pear pebble pelican pencil penguin pepper petal piano picnic pigeon pillow pine pitcher plaster plum pocket polka pond poplar
poppy porch porridge postcard potato pottery primrose pudding puffin pumpkin puppet quarry quartz quill quilt rabbit radio radish railway rainbow
raisin raspberry reed ribbon river robin rocket rosemary rowing rudder saddle saffron sail salmon sandal sandwich satchel saucer scarf school
scooter seagull seashell seaside shallot shawl sheep shelf shoelace shore shovel shutter silver skipping sleigh slipper snowdrop sofa sparrow spinach
spindle spoon spruce squirrel stable starling station stocking stone stove straw stream sugar summer sundial sunflower swallow swan sycamore tailor
tambourine tandem tangerine tapestry tartan teapot teaspoon thimble thistle thunder ticket timber toast toffee tomato torch tortoise towel tractor trellis
trombone trout trumpet tulip tunnel turnip turtle twilight umbrella valley vanilla velvet village vine violet violin waffle wagon walnut
walrus waltz wardrobe waterfall weaver wheat wheel whistle wicker willow window winter wool workshop wren yarn yoghurt zebra zinnia
`
export const words = list.trim().split(/\s+/)
