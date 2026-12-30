import Foundation
enum ZipIntent {
    static func tool(_ p:String)->String? {
        guard !["not ","don't","don’t","never","avoid","isn't","isn’t"].contains(where:p.contains) else {return nil}
        let lighter=["too dark","underexposed","too dim","more light","make it lighter","brighten"].contains(where:p.contains)
        let darker=["too bright","overexposed","too light","less light","make it darker","darken"].contains(where:p.contains)
        guard lighter != darker else {return nil}
        return lighter ? "Brighten" : "Darken"
    }
}
