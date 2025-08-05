export type RichMessage = { 
    cards?: CarouselCard[];
    suggestions?: Suggestion[];
    image?: string; //the url of the image in the media type
  }
  
 export type TypeMeta = {
    [key: string]: any;
  };

  export type Suggestion = {
      id?: string;
      text: string; //the text of the choice
   payload?: string; //the payload of the choice. should be computed automatically
   target_flow?: string; //the flow to go to when the choice is selected
   edge_id?: string; //the edge to go to when the choice is selected
   type?: string | 'default'; //the type of the choice. default is the normal one; it can then be an action such as browser, location, dial
   type_meta?: TypeMeta; //the metadata of the type. for example, if the type is browser, it will have a url property
  }
  
  export type CarouselCard = { 
    title?: string;
    image?: any; //Image model
    thumbnail?: any; //Image model
    description?: string;
    suggestions?: Suggestion[];
    height?: string | "MEDIUM_HEIGHT"; //SHORT_HEIGHT, MEDIUM_HEIGHT, TALL_HEIGHT
    width?: string | "MEDIUM_WIDTH"; //SMALL_WIDTH, MEDIUM_WIDTH
    orientation?: string | "VERTICAL"; //HORIZONTAL, VERTICAL
  }
  
  export type Change = { //currently only used to show confirmation toasts in the changehistory component. It can be extended in the future to incorporate all of the data of a change and allow for rollbacks (undo/redo)
    type: string;
    message: string;
    visible: boolean;
  }
