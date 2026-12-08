import spacy
from spacy import displacy
# Load the trained NER model
# Replace 'path_to_your_model' with the actual path to your trained model
nlp = spacy.load('/Users/mirayozmutlu/Documents/GitHub/DH-Project---Runaway-Slave-Advertisements/NER')

# Input advertisement text
ad_text = """This is to give notice that on the 16th of July, 1716, Runaway from his Master, David Lyell, an Indian Man named Nim, he lately belonged to Mr. James Moore, he is about one and twenty years of Age and is a short broad shouldered Fellow his hair hath lately been cut off, he has a swelling on the back of his right hand, and can do something in the Carpenters trade, he hath with him two new shirts, a new wastecoat, and breeches of white course linnen, and the same of blew striped; a homespun Coat, wears a Hat, Shoes, stockings. ’Tis believed he endeavours to get on board some Vessel. Whoever takes up the said Indian in the Jerseys, and brings him to his said Master shall have forty shillings and charges and if in any other government Five pounds if they give but notice where his is, so that his Master may have him again. Direct to David Lyell in NewYork or at Amboy in New-Jersey."""

# Process the text with the trained model
doc = nlp(ad_text)



# Extract and print entities
print("Entities detected:")
for ent in doc.ents:
    print(f"{ent.text} ({ent.label_})")

displacy.render(doc, style="ent", jupyter=True)

